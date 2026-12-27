import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { gsap } from "gsap";
import {
  boardGeometry,
  coverFace,
  sheetGeometry,
  bendSheet,
  PAGE_W,
  PAGE_H,
  COVER_W,
  COVER_H,
  BOARD_DEPTH,
  BOARD_BEVEL,
} from "./book-geometry";
import { makeMaterials, pageTexture, readBookColors } from "./book-materials";

export type HitRegion = { left: number; top: number; width: number; height: number };
export type BookRenderer = {
  open: (done: () => void) => void;
  turn: (page: number, done: () => void) => void;
  dispose: () => void;
};

export function createBookRenderer(
  canvas: HTMLCanvasElement,
  onLayout: (regions: HitRegion[]) => void,
): BookRenderer {
  const colors = readBookColors();
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "default" });
  const low = window.innerWidth < 600 || (navigator.hardwareConcurrency || 4) <= 4;
  let ratio = Math.min(devicePixelRatio, low ? 1.5 : 1.75);
  renderer.setPixelRatio(ratio);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(colors.paper, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.05);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.22;
  room.dispose();
  pmrem.dispose();

  const materials = makeMaterials(colors, low);
  const root = new THREE.Group();
  scene.add(root);

  const geometries = new Set<THREE.BufferGeometry>();
  const ownedMaterials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  const trackMaterial = (material: THREE.Material) => {
    ownedMaterials.add(material);
    for (const value of Object.values(material)) {
      if (value instanceof THREE.Texture) textures.add(value);
    }
    return material;
  };
  const mesh = (
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    parent: THREE.Object3D = root,
    castShadow = true,
  ) => {
    geometries.add(geometry);
    trackMaterial(material);
    const object = new THREE.Mesh(geometry, material);
    object.castShadow = castShadow;
    object.receiveShadow = true;
    parent.add(object);
    return object;
  };

  // Distinct physical hardcover parts: back board, front board hinged at the spine, curved spine, and layered page block.
  const BOARD_Z = 0.21;
  const FACE_OFFSET = BOARD_DEPTH / 2 + BOARD_BEVEL + 0.002;

  const backBoard = mesh(boardGeometry(), materials.clothMaterial);
  backBoard.position.z = -BOARD_Z;

  // Front cover rotates cleanly around the actual spine hinge at x = 0, z = 0.
  // When closed (rotation.y = 0) it sits at z = +BOARD_Z; when open (rotation.y = -PI) it lands flush at z = -BOARD_Z.
  const hinge = new THREE.Group();
  hinge.position.set(0, 0, 0);
  root.add(hinge);
  const frontBoard = mesh(boardGeometry(), materials.clothMaterial, hinge);
  frontBoard.position.z = BOARD_Z;
  const frontFace = mesh(coverFace(), materials.outerMaterial, hinge, false);
  frontFace.position.z = BOARD_Z + FACE_OFFSET;
  const insideFace = mesh(coverFace(), materials.paperMaterial, hinge, false);
  insideFace.rotation.y = Math.PI;
  insideFace.position.set(COVER_W, 0, BOARD_Z - FACE_OFFSET);

  // Curved spine seamlessly meets the square spine edge of the front & back covers (no corner notch).
  const spineGroup = new THREE.Group();
  root.add(spineGroup);
  const spineRadius = BOARD_Z + BOARD_DEPTH / 2 + BOARD_BEVEL - 0.004;
  const spine = mesh(
    new THREE.CylinderGeometry(spineRadius, spineRadius, COVER_H, 36, 1, true, Math.PI, Math.PI),
    materials.clothMaterial,
    spineGroup,
  );
  spine.position.x = 0.025;
  spine.material.side = THREE.DoubleSide;

  // Subtle raised bookbinding ribs across the spine for physical hardcover realism.
  for (const ribY of [-1.25, -0.42, 0.42, 1.25]) {
    const rib = mesh(
      new THREE.TorusGeometry(spineRadius + 0.002, 0.011, 8, 24, Math.PI),
      materials.clothMaterial,
      spineGroup,
      false,
    );
    rib.rotation.x = Math.PI / 2;
    rib.rotation.z = Math.PI / 2;
    rib.position.set(0.025, ribY, 0);
  }

  // Sewn headbands tucked inside the spine ends.
  for (const y of [-PAGE_H / 2 - 0.015, PAGE_H / 2 + 0.015]) {
    const headband = mesh(
      new THREE.TorusGeometry(0.145, 0.018, 6, 20, Math.PI),
      new THREE.MeshStandardMaterial({ color: colors.beige, roughness: 0.92 }),
      spineGroup,
      false,
    );
    headband.rotation.x = Math.PI / 2;
    headband.rotation.z = Math.PI / 2;
    headband.position.set(0.02, y, 0);
  }

  // Layered page block: 64 staggered leaves merged into a single draw call.
  const positions: number[] = [];
  const normals: number[] = [];
  const quad = (a: number[], b: number[], c: number[], d: number[], n: number[]) => {
    for (const p of [a, b, d, b, c, d]) {
      positions.push(...p);
      normals.push(...n);
    }
  };
  for (let i = 0; i < 64; i++) {
    const z = -0.148 + i * 0.0046;
    const x = PAGE_W + 0.04 + Math.sin(i * 5.7) * 0.006;
    const y = PAGE_H / 2 + Math.sin(i * 3.3) * 0.003;
    quad([x, -y, z], [x, y, z], [x, y, z + 0.003], [x, -y, z + 0.003], [1, 0, 0]);
    for (const sign of [-1, 1]) {
      quad([0.04, sign * y, z], [x, sign * y, z], [x, sign * y, z + 0.003], [0.04, sign * y, z + 0.003], [0, sign, 0]);
    }
  }
  const edgeGeometry = new THREE.BufferGeometry();
  edgeGeometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  edgeGeometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  const edgeMaterial = new THREE.MeshStandardMaterial({ color: colors.beige, roughness: 0.98, side: THREE.DoubleSide });
  mesh(edgeGeometry, edgeMaterial, root, false);

  const leftStack = mesh(edgeGeometry.clone(), edgeMaterial.clone(), root, false);
  leftStack.scale.set(-1, 1, 0.22);
  leftStack.position.z = -0.11;
  leftStack.visible = false;

  const cols = low ? 24 : 40;
  const rows = low ? 6 : 10;

  // Right resting page.
  const rightGeometry = sheetGeometry(cols, rows);
  bendSheet(rightGeometry, 0, true);
  const rightMaterial = materials.paperMaterial.clone();
  rightMaterial.map = pageTexture("right", 0, colors, materials.font, { low });
  const right = mesh(rightGeometry, rightMaterial, root, false);
  right.position.z = 0.148;

  // Left resting page (properly oriented, never mirrored).
  const leftGeometry = sheetGeometry(cols, rows);
  bendSheet(leftGeometry, 0, true);
  const leftPositions = leftGeometry.attributes.position;
  const leftUv = leftGeometry.attributes.uv;
  for (let i = 0; i < leftPositions.count; i++) {
    leftPositions.setX(i, -leftPositions.getX(i));
    leftUv.setX(i, 1 - leftUv.getX(i));
  }
  leftGeometry.setIndex(
    Array.from(leftGeometry.index!.array).reduce<number[]>((out, _, index, array) => {
      if (index % 3 === 0) out.push(array[index], array[index + 2], array[index + 1]);
      return out;
    }, []),
  );
  leftGeometry.computeVertexNormals();
  const leftMaterial = materials.paperMaterial.clone();
  leftMaterial.map = pageTexture("left", 0, colors, materials.font, { low });
  const left = mesh(leftGeometry, leftMaterial, root, false);
  left.position.z = -0.072;
  left.visible = false;

  // Single naturally curved turning sheet (used only on explicit page turns).
  const turnGeometry = sheetGeometry(cols, rows);
  bendSheet(turnGeometry, 0);
  const turnMaterial = materials.paperMaterial.clone();
  const turning = mesh(turnGeometry, turnMaterial, root, false);
  turning.position.z = 0.156;
  turning.visible = false;

  const turnBackMaterial = materials.paperMaterial.clone();
  turnBackMaterial.side = THREE.BackSide;
  const turningBack = mesh(turnGeometry, turnBackMaterial, turning, false);
  turningBack.position.z = -0.002;

  // Soft studio lighting without a large floor plane or harsh shadows.
  const ambient = new THREE.HemisphereLight(colors.paper, colors.beige, 0.95);
  scene.add(ambient);

  const key = new THREE.DirectionalLight(colors.paper, 2.15);
  key.position.set(-2.5, 4.5, 7.5);
  key.castShadow = true;
  key.shadow.mapSize.set(low ? 1024 : 1536, low ? 1024 : 1536);
  Object.assign(key.shadow.camera, { left: -4.2, right: 4.2, top: 3.4, bottom: -3.4, near: 1, far: 18 });
  key.shadow.normalBias = 0.02;
  key.shadow.bias = -0.0002;
  key.shadow.radius = 4;
  scene.add(key);

  const fill = new THREE.DirectionalLight(colors.pink, 0.62);
  fill.position.set(3.8, -1.8, 5.5);
  scene.add(fill);

  // Soft radial contact shadow directly beneath the book (no large floor plane).
  const contactCanvas = document.createElement("canvas");
  contactCanvas.width = contactCanvas.height = 256;
  const ctx = contactCanvas.getContext("2d")!;
  const gradient = ctx.createRadialGradient(128, 128, 28, 128, 128, 128);
  gradient.addColorStop(0, colors.ink);
  gradient.addColorStop(0.6, `${colors.ink}44`);
  gradient.addColorStop(1, "transparent");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);
  const contactMap = new THREE.CanvasTexture(contactCanvas);
  contactMap.colorSpace = THREE.SRGBColorSpace;
  const contact = mesh(
    new THREE.PlaneGeometry(4.4, 4.9),
    new THREE.MeshBasicMaterial({ map: contactMap, transparent: true, opacity: 0.16, depthWrite: false }),
    scene,
    false,
  );
  contact.position.set(0, -0.08, -0.38);

  let disposed = false;
  let opened = false;
  let currentPage = 0;
  let width = 1;
  let height = 1;
  let slowFrames = 0;
  const animation = { opening: 0, entrance: 0 };
  const timelines = new Set<gsap.core.Timeline>();

  const render = () => {
    if (disposed || document.hidden) return;
    const start = performance.now();
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
    if (performance.now() - start > 22) slowFrames++;
    if (slowFrames > 18 && ratio > 1) {
      ratio = 1;
      renderer.setPixelRatio(1);
      renderer.setSize(width, height, false);
      slowFrames = 0;
    }
  };

  const layout = () => {
    scene.updateMatrixWorld(true);
    camera.updateMatrixWorld(true);
    const project = (u: number, v: number) =>
      right.localToWorld(new THREE.Vector3(0.04 + u * PAGE_W, (0.5 - v) * PAGE_H, 0.055)).project(camera);
    onLayout(
      Array.from({ length: 5 }, (_, i) => {
        const a = project(0.115, (440 + i * 132) / 1440);
        const b = project(0.9, (545 + i * 132) / 1440);
        return {
          left: ((a.x + 1) * width) / 2,
          top: ((1 - a.y) * height) / 2,
          width: ((b.x - a.x) * width) / 2,
          height: ((a.y - b.y) * height) / 2,
        };
      }),
    );
  };

  const compose = () => {
    const p = animation.opening;
    // Center the closed book (-COVER_W / 2) and smoothly center the open spread (0).
    root.position.set((-COVER_W / 2) * (1 - p), -0.06 - 0.25 * (1 - animation.entrance), 0.04);
    root.rotation.set(-0.04 * (1 - p) + 0.06 * p, -0.16 * (1 - p), -0.05 * (1 - p));
    hinge.rotation.y = -Math.PI * p;

    // Spine rotates cleanly behind the open gutter so it never pokes between pages.
    spineGroup.rotation.y = (-Math.PI / 2) * p;
    spineGroup.position.set(0, 0, -BOARD_Z * p);
    spineGroup.scale.set(1, 1, 1 - 0.55 * p);

    // Reveal the left spread cleanly once the front cover swings past halfway (no extra phantom page turn).
    const showLeft = p >= 0.72;
    left.visible = showLeft;
    leftStack.visible = showLeft;

    const aspect = width / height;
    const distance = Math.max(7.4, (4.8 + 4.3 * p) / aspect);
    camera.position.set(0, -0.35 * (1 - p) - 0.18 * p, distance + (1 - animation.entrance) * 1.2);
    contact.scale.set(1 + p * 0.72, 1 + p * 0.05, 1);
    contact.material.opacity = 0.16 - p * 0.03;
    render();
  };

  const resize = () => {
    const bounds = canvas.getBoundingClientRect();
    width = Math.max(1, bounds.width);
    height = Math.max(1, bounds.height);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    compose();
    if (opened) layout();
  };

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  const visibility = () => {
    timelines.forEach((t) => (document.hidden ? t.pause() : t.resume()));
    render();
  };
  document.addEventListener("visibilitychange", visibility);
  const contextLost = (event: Event) => {
    event.preventDefault();
    canvas.dispatchEvent(new CustomEvent("book-render-error"));
  };
  canvas.addEventListener("webglcontextlost", contextLost);
  resize();

  const entrance = gsap.timeline({ onUpdate: compose });
  timelines.add(entrance);
  entrance.to(animation, { entrance: 1, duration: 1.25, ease: "power3.out" });

  const inspect =
    process.env.NODE_ENV === "development" ? new URLSearchParams(location.search).get("book-inspect") : null;
  if (inspect === "closed") {
    entrance.progress(1).pause();
  }

  return {
    open(done) {
      opened = true;
      const timeline = gsap.timeline({
        onUpdate: compose,
        onComplete: () => {
          layout();
          done();
        },
      });
      timelines.add(timeline);
      // Cleanly open only the front cover around the spine hinge — no extra automatic page turn.
      timeline.to(animation, { opening: 1, duration: 1.65, ease: "power2.inOut" });
      if (inspect === "half") timeline.progress(0.5).pause();
      if (inspect === "open" || inspect === "turn") timeline.progress(1);
    },
    turn(page, done) {
      turning.visible = true;
      const backwards = page < currentPage;
      const progress = { value: backwards ? 1 : 0 };

      const nextLeftTex = pageTexture("left", page, colors, materials.font, { low });
      const nextRightTex = pageTexture("right", page, colors, materials.font, { low });
      const flippedBackTex = pageTexture(
        backwards ? "right" : "left",
        backwards ? currentPage : page,
        colors,
        materials.font,
        { low, flipHorizontal: true },
      );
      textures.add(nextLeftTex);
      textures.add(nextRightTex);
      textures.add(flippedBackTex);

      const previousLeft = leftMaterial.map!;
      const previousRight = rightMaterial.map!;

      if (backwards) {
        leftMaterial.map = nextLeftTex;
        leftMaterial.needsUpdate = true;
        turnMaterial.map = nextRightTex;
        turnBackMaterial.map = flippedBackTex;
      } else {
        rightMaterial.map = nextRightTex;
        rightMaterial.needsUpdate = true;
        turnMaterial.map = previousRight;
        turnBackMaterial.map = flippedBackTex;
      }
      turnMaterial.needsUpdate = turnBackMaterial.needsUpdate = true;
      bendSheet(turnGeometry, progress.value);
      render();

      const timeline = gsap.timeline({
        onComplete: () => {
          turning.visible = false;
          if (backwards) {
            rightMaterial.map = nextRightTex;
            rightMaterial.needsUpdate = true;
          } else {
            leftMaterial.map = nextLeftTex;
            leftMaterial.needsUpdate = true;
          }
          previousLeft.dispose();
          previousRight.dispose();
          flippedBackTex.dispose();
          textures.delete(previousLeft);
          textures.delete(previousRight);
          textures.delete(flippedBackTex);
          turnBackMaterial.map = null;
          currentPage = page;
          render();
          layout();
          done();
        },
      });
      timelines.add(timeline);
      timeline.to(progress, {
        value: backwards ? 0 : 1,
        duration: 1.0,
        ease: "power2.inOut",
        onUpdate: () => {
          bendSheet(turnGeometry, progress.value);
          turning.position.z = 0.156 - progress.value * 0.22;
          render();
        },
      });
      if (inspect === "turn") timeline.progress(0.52).pause();
    },
    dispose() {
      disposed = true;
      observer.disconnect();
      timelines.forEach((t) => t.kill());
      document.removeEventListener("visibilitychange", visibility);
      canvas.removeEventListener("webglcontextlost", contextLost);
      geometries.forEach((g) => g.dispose());
      ownedMaterials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      environment.dispose();
      key.shadow.dispose();
      renderer.renderLists.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      scene.clear();
    },
  };
}
