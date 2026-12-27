import * as THREE from "three";
import { bookIntroConfig as copy } from "@/config/book-intro";

export type BookColors = { ink: string; rose: string; pink: string; paper: string; beige: string };

export function readBookColors(): BookColors {
  const css = getComputedStyle(document.documentElement);
  const read = (name: string) => css.getPropertyValue(`--palette-${name}`).trim();
  return {
    ink: read("brown") || "#4A3A3D",
    rose: read("rose") || "#F6A7B8",
    pink: read("pink") || "#F8C1C9",
    paper: read("peach") || "#FDE6D8",
    beige: read("beige") || "#E7C9A5",
  };
}

function canvas(width: number, height = width) {
  const element = document.createElement("canvas");
  element.width = width;
  element.height = height;
  return { element, ctx: element.getContext("2d")! };
}

function map(element: HTMLCanvasElement, color = true, anisotropy = 8) {
  const texture = new THREE.CanvasTexture(element);
  if (color) texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy;
  return texture;
}

/** Realistic woven linen hardcover with French-joint hinge groove, pressed border frame, and rose-gold foil lettering. */
export function makeMaterials(colors: BookColors, low = false) {
  const clothSize = low ? 512 : 1024;
  const anisotropy = low ? 4 : 8;
  const cloth = canvas(clothSize);
  const height = canvas(clothSize);
  const roughness = canvas(clothSize);
  const image = height.ctx.createImageData(clothSize, clothSize);
  let seed = 73;
  for (let y = 0; y < clothSize; y++) {
    for (let x = 0; x < clothSize; x++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const warp = Math.sin((x * Math.PI) / 2.5) * 18;
      const weft = Math.sin((y * Math.PI) / 3.5) * 15;
      const fiber = (seed / 4294967296 - 0.5) * 34;
      const value = Math.max(0, Math.min(255, 128 + warp + weft + fiber));
      const i = (y * clothSize + x) * 4;
      image.data[i] = image.data[i + 1] = image.data[i + 2] = value;
      image.data[i + 3] = 255;
    }
  }
  height.ctx.putImageData(image, 0, 0);

  // Richer deep cloth tone so the hardcover looks tactile instead of washed out.
  cloth.ctx.fillStyle = colors.ink;
  cloth.ctx.fillRect(0, 0, clothSize, clothSize);
  cloth.ctx.fillStyle = "rgba(18, 10, 12, 0.22)";
  cloth.ctx.fillRect(0, 0, clothSize, clothSize);
  cloth.ctx.globalCompositeOperation = "soft-light";
  cloth.ctx.globalAlpha = 0.56;
  cloth.ctx.drawImage(height.element, 0, 0);
  cloth.ctx.globalCompositeOperation = "source-over";
  cloth.ctx.globalAlpha = 1;

  roughness.ctx.fillStyle = "#d4d4d4";
  roughness.ctx.fillRect(0, 0, clothSize, clothSize);
  roughness.ctx.globalAlpha = 0.28;
  roughness.ctx.drawImage(height.element, 0, 0);

  const clothMap = map(cloth.element, true, anisotropy);
  const bumpMap = map(height.element, false, anisotropy);
  const roughnessMap = map(roughness.element, false, anisotropy);

  // Front cover diffuse, emboss bump, and foil roughness maps.
  const coverW = low ? 1024 : 1536;
  const coverH = low ? 1365 : 2048;
  const s = coverW / 1536;
  const cover = canvas(coverW, coverH);
  cover.ctx.drawImage(cloth.element, 0, 0, coverW, coverH);

  // Subtle edge vignette for natural hardcover depth.
  const vignette = cover.ctx.createRadialGradient(
    coverW * 0.52,
    coverH * 0.46,
    coverW * 0.2,
    coverW * 0.5,
    coverH * 0.5,
    coverH * 0.72,
  );
  vignette.addColorStop(0, "rgba(255, 232, 224, 0.05)");
  vignette.addColorStop(0.7, "rgba(0, 0, 0, 0)");
  vignette.addColorStop(1, "rgba(16, 8, 10, 0.34)");
  cover.ctx.fillStyle = vignette;
  cover.ctx.fillRect(0, 0, coverW, coverH);

  // French-joint spine crease groove along the left binding edge.
  const grooveX = 112 * s;
  const grooveGrad = cover.ctx.createLinearGradient(grooveX - 24 * s, 0, grooveX + 26 * s, 0);
  grooveGrad.addColorStop(0, "rgba(14, 6, 8, 0.38)");
  grooveGrad.addColorStop(0.35, "rgba(10, 4, 6, 0.52)");
  grooveGrad.addColorStop(0.62, "rgba(255, 226, 214, 0.14)");
  grooveGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
  cover.ctx.fillStyle = grooveGrad;
  cover.ctx.fillRect(grooveX - 24 * s, 0, 50 * s, coverH);

  // Blind-debossed double border frame + corner hairlines.
  const frameLeft = 176 * s;
  const frameRight = coverW - 110 * s;
  const frameTop = 128 * s;
  const frameBottom = coverH - 128 * s;
  const drawFrame = (ctx: CanvasRenderingContext2D, stroke: string, width: number, inset = 0) => {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.strokeRect(
      frameLeft + inset,
      frameTop + inset,
      frameRight - frameLeft - inset * 2,
      frameBottom - frameTop - inset * 2,
    );
  };
  drawFrame(cover.ctx, "rgba(18, 8, 10, 0.42)", 4 * s, 0);
  drawFrame(cover.ctx, "rgba(246, 167, 184, 0.28)", 2 * s, 18 * s);

  const font = getComputedStyle(document.documentElement).getPropertyValue("--font-serif").trim() || "Georgia";
  const sansFont = "'DM Sans', 'Segoe UI', system-ui, sans-serif";
  const centerX = (frameLeft + frameRight) / 2;

  // Delicate foil ornament above and below the title.
  cover.ctx.strokeStyle = colors.rose;
  cover.ctx.globalAlpha = 0.55;
  cover.ctx.lineWidth = 2.5 * s;
  cover.ctx.beginPath();
  cover.ctx.moveTo(centerX - 120 * s, 470 * s);
  cover.ctx.lineTo(centerX + 120 * s, 470 * s);
  cover.ctx.moveTo(centerX - 72 * s, 1410 * s);
  cover.ctx.lineTo(centerX + 72 * s, 1410 * s);
  cover.ctx.stroke();
  cover.ctx.globalAlpha = 1;

  // Foil title & subtitle with crisp deboss shadow.
  const foilGrad = cover.ctx.createLinearGradient(centerX - 300 * s, 500 * s, centerX + 300 * s, 1100 * s);
  foilGrad.addColorStop(0, colors.pink);
  foilGrad.addColorStop(0.5, colors.rose);
  foilGrad.addColorStop(1, colors.paper);

  cover.ctx.textAlign = "center";
  cover.ctx.fillStyle = foilGrad;
  cover.ctx.shadowColor = "rgba(18, 8, 10, 0.65)";
  cover.ctx.shadowOffsetY = 4 * s;
  cover.ctx.shadowBlur = 3 * s;
  cover.ctx.font = `400 ${Math.round(164 * s)}px ${font}`;
  ["Welcome to", "My Coding", "Journey"].forEach((line, i) =>
    cover.ctx.fillText(line, centerX, (665 + i * 182) * s),
  );
  cover.ctx.font = `italic ${Math.round(58 * s)}px ${font}`;
  cover.ctx.fillStyle = colors.pink;
  cover.ctx.fillText("Every line of code", centerX, 1225 * s);
  cover.ctx.fillText("is a new chapter.", centerX, 1300 * s);
  cover.ctx.font = `normal 600 ${Math.round(56 * s)}px ${sansFont}`;
  cover.ctx.fillStyle = foilGrad;
  cover.ctx.fillText(copy.initials, centerX, 1735 * s);
  cover.ctx.strokeStyle = colors.rose;
  cover.ctx.globalAlpha = 0.45;
  cover.ctx.lineWidth = 2 * s;
  cover.ctx.beginPath();
  cover.ctx.moveTo(centerX - 185 * s, 1718 * s);
  cover.ctx.lineTo(centerX - 115 * s, 1718 * s);
  cover.ctx.moveTo(centerX + 115 * s, 1718 * s);
  cover.ctx.lineTo(centerX + 185 * s, 1718 * s);
  cover.ctx.stroke();
  cover.ctx.globalAlpha = 1;

  // Emboss/deboss bump map for lettering, frame, and spine groove.
  const emboss = canvas(coverW, coverH);
  emboss.ctx.drawImage(height.element, 0, 0, coverW, coverH);
  emboss.ctx.fillStyle = "#2a2a2a";
  emboss.ctx.fillRect(grooveX - 8 * s, 0, 14 * s, coverH);
  drawFrame(emboss.ctx, "#383838", 5 * s, 0);
  drawFrame(emboss.ctx, "#444444", 3 * s, 18 * s);
  emboss.ctx.textAlign = "center";
  emboss.ctx.fillStyle = "#363636";
  emboss.ctx.font = `400 ${Math.round(164 * s)}px ${font}`;
  ["Welcome to", "My Coding", "Journey"].forEach((line, i) =>
    emboss.ctx.fillText(line, centerX, (665 + i * 182) * s),
  );
  emboss.ctx.font = `normal 600 ${Math.round(56 * s)}px ${sansFont}`;
  emboss.ctx.fillText(copy.initials, centerX, 1735 * s);

  // Separate roughness map so linen stays matte while foil lettering catches soft specular sheen.
  const coverRough = canvas(coverW, coverH);
  coverRough.ctx.drawImage(roughness.element, 0, 0, coverW, coverH);
  coverRough.ctx.textAlign = "center";
  coverRough.ctx.fillStyle = "#5a5a5a";
  coverRough.ctx.font = `400 ${Math.round(164 * s)}px ${font}`;
  ["Welcome to", "My Coding", "Journey"].forEach((line, i) =>
    coverRough.ctx.fillText(line, centerX, (665 + i * 182) * s),
  );
  coverRough.ctx.font = `normal 600 ${Math.round(56 * s)}px ${sansFont}`;
  coverRough.ctx.fillText(copy.initials, centerX, 1735 * s);

  const grain = canvas(low ? 256 : 512);
  grain.ctx.fillStyle = colors.paper;
  grain.ctx.fillRect(0, 0, grain.element.width, grain.element.height);
  grain.ctx.globalAlpha = 0.065;
  grain.ctx.drawImage(height.element, 0, 0, grain.element.width, grain.element.height);
  const paperMap = map(grain.element, true, anisotropy);

  const clothMaterial = new THREE.MeshPhysicalMaterial({
    map: clothMap,
    bumpMap,
    bumpScale: 0.014,
    roughnessMap,
    roughness: 0.92,
    sheen: 0.22,
    sheenColor: new THREE.Color(colors.pink),
    sheenRoughness: 0.9,
  });
  const outerMaterial = clothMaterial.clone();
  outerMaterial.map = map(cover.element, true, anisotropy);
  outerMaterial.bumpMap = map(emboss.element, false, anisotropy);
  outerMaterial.bumpScale = 0.013;
  outerMaterial.roughnessMap = map(coverRough.element, false, anisotropy);
  outerMaterial.roughness = 0.88;

  const paperMaterial = new THREE.MeshStandardMaterial({
    map: paperMap,
    roughness: 0.95,
    bumpMap,
    bumpScale: 0.0011,
  });

  return { clothMaterial, outerMaterial, paperMaterial, paperMap, font, anisotropy };
}

function wrap(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, width: number, leading: number) {
  let line = "";
  for (const word of text.split(" ")) {
    if (ctx.measureText(`${line}${word} `).width > width && line) {
      ctx.fillText(line.trim(), x, y);
      line = "";
      y += leading;
    }
    line += `${word} `;
  }
  ctx.fillText(line.trim(), x, y);
  return y + leading;
}

export function pageTexture(
  side: "left" | "right",
  page: number,
  colors: BookColors,
  font: string,
  options?: { low?: boolean; flipHorizontal?: boolean },
) {
  const low = options?.low ?? false;
  const flipHorizontal = options?.flipHorizontal ?? false;
  const w = low ? 768 : 1024;
  const h = low ? 1080 : 1440;
  const s = w / 1024;
  const { element, ctx } = canvas(w, h);

  if (flipHorizontal) {
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
  }

  ctx.fillStyle = colors.paper;
  ctx.fillRect(0, 0, w, h);

  const gutter = ctx.createLinearGradient(
    side === "right" ? 0 : w,
    0,
    side === "right" ? 150 * s : w - 150 * s,
    0,
  );
  gutter.addColorStop(0, colors.beige);
  gutter.addColorStop(0.55, colors.paper);
  gutter.addColorStop(1, colors.paper);
  ctx.fillStyle = gutter;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = colors.ink;
  ctx.textBaseline = "alphabetic";
  ctx.font = `${Math.round(26 * s)}px sans-serif`;
  ctx.fillText(side === "left" ? (page ? `Chapter 0${page}` : "A note to the reader") : "Contents", 125 * s, 145 * s);

  if (side === "left") {
    const chapter = copy.chapters[Math.max(0, page - 1)];
    ctx.font = `400 ${Math.round(100 * s)}px ${font}`;
    let y = wrap(ctx, page ? chapter.title : "Hello, I'm Anshul Jagota.", 125 * s, 390 * s, 770 * s, 110 * s);
    ctx.font = `${Math.round(38 * s)}px sans-serif`;
    y = wrap(ctx, page ? chapter.description : copy.introduction, 125 * s, y + 65 * s, 750 * s, 64 * s);
    ctx.font = `italic ${Math.round(52 * s)}px ${font}`;
    wrap(ctx, copy.subtitle, 125 * s, Math.max(1000 * s, y + 80 * s), 750 * s, 64 * s);
    ctx.font = `normal 600 ${Math.round(34 * s)}px 'DM Sans', 'Segoe UI', system-ui, sans-serif`;
    ctx.fillText(copy.initials, 125 * s, 1210 * s);
  } else {
    ctx.font = `400 ${Math.round(108 * s)}px ${font}`;
    ctx.fillText("The chapters", 125 * s, 335 * s);
    copy.chapters.forEach((chapter, i) => {
      const y = (500 + i * 132) * s;
      ctx.font = `${Math.round(26 * s)}px sans-serif`;
      ctx.fillText(`0${i + 1}`, 125 * s, y);
      ctx.font = `${Math.round(58 * s)}px ${font}`;
      ctx.fillText(chapter.title, 220 * s, y);
      ctx.font = `${Math.round(32 * s)}px sans-serif`;
      ctx.fillText("↗", 850 * s, y);
      ctx.strokeStyle = colors.beige;
      ctx.lineWidth = 2 * s;
      ctx.beginPath();
      ctx.moveTo(125 * s, y + 42 * s);
      ctx.lineTo(900 * s, y + 42 * s);
      ctx.stroke();
    });
    ctx.font = `${Math.round(27 * s)}px sans-serif`;
    ctx.fillText("Choose a chapter to explore.", 125 * s, 1220 * s);
  }

  ctx.strokeStyle = colors.beige;
  ctx.lineWidth = 2 * s;
  ctx.beginPath();
  ctx.moveTo(125 * s, 1300 * s);
  ctx.lineTo(900 * s, 1300 * s);
  ctx.stroke();
  ctx.font = `${Math.round(24 * s)}px sans-serif`;
  ctx.fillStyle = colors.ink;
  ctx.fillText(side === "left" ? "Coding journey" : "Anshul Jagota", 125 * s, 1350 * s);
  ctx.textAlign = "right";
  ctx.fillText(String(page * 2 + (side === "left" ? 1 : 2)).padStart(2, "0"), 900 * s, 1350 * s);

  return map(element, true, low ? 4 : 8);
}
