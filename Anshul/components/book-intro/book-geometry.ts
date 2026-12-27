import * as THREE from "three";

export const PAGE_W = 2.54;
export const PAGE_H = 3.58;
export const COVER_W = 2.74;
export const COVER_H = 3.80;
export const BOARD_DEPTH = 0.08;
export const BOARD_BEVEL = 0.016;

/** Hardcover board shape: flush square corners along the spine edge (left) and tailored rounded corners on the fore-edge (right). */
export function hardcoverShape(width: number, height: number, outerRadius: number) {
  const x = -width / 2;
  const y = -height / 2;
  const shape = new THREE.Shape();
  shape.moveTo(x, y);
  shape.lineTo(x + width - outerRadius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + outerRadius);
  shape.lineTo(x + width, y + height - outerRadius);
  shape.quadraticCurveTo(x + width, y + height, x + width - outerRadius, y + height);
  shape.lineTo(x, y + height);
  shape.closePath();
  return shape;
}

export function boardGeometry() {
  const innerW = COVER_W - BOARD_BEVEL * 2;
  const innerH = COVER_H - BOARD_BEVEL * 2;
  const geometry = new THREE.ExtrudeGeometry(hardcoverShape(innerW, innerH, 0.06), {
    depth: BOARD_DEPTH,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: BOARD_BEVEL,
    bevelThickness: BOARD_BEVEL,
    curveSegments: 10,
  });
  geometry.translate(COVER_W / 2, 0, -BOARD_DEPTH / 2);
  return geometry;
}

export function coverFace() {
  const innerW = COVER_W - BOARD_BEVEL * 2;
  const innerH = COVER_H - BOARD_BEVEL * 2;
  const geometry = new THREE.ShapeGeometry(hardcoverShape(innerW, innerH, 0.06), 12);
  const position = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  for (let i = 0; i < position.count; i++) {
    uv.setXY(i, position.getX(i) / innerW + 0.5, position.getY(i) / innerH + 0.5);
  }
  geometry.translate(COVER_W / 2, 0, 0);
  return geometry;
}

/** Bound sheet with a stiff stitched gutter, flexible middle, and eased fore-edge. */
export function sheetGeometry(cols = 40, rows = 10) {
  const geometry = new THREE.PlaneGeometry(PAGE_W, PAGE_H, cols, rows);
  geometry.userData.cols = cols;
  geometry.userData.rows = rows;
  geometry.translate(PAGE_W / 2 + 0.04, 0, 0);
  return geometry;
}

export function bendSheet(geometry: THREE.BufferGeometry, progress: number, resting = false) {
  const cols = (geometry.userData.cols as number | undefined) ?? 40;
  const rows = (geometry.userData.rows as number | undefined) ?? 10;
  const positions = geometry.attributes.position;
  const turn = progress * Math.PI;
  const sinTurn = Math.sin(turn);

  for (let row = 0; row <= rows; row++) {
    const v = row / rows;
    const y = (0.5 - v) * PAGE_H;
    const vCurve = Math.sin(v * Math.PI);
    for (let col = 0; col <= cols; col++) {
      const u = col / cols;
      const angle = turn + sinTurn * Math.sin(u * Math.PI) * 0.38;
      const radius = u * PAGE_W;
      const gutterArch = 0.055 * Math.sin(u * Math.PI) * (1 - 0.35 * sinTurn);
      const liftCurl = sinTurn * 0.13 * vCurve * u;
      const x = 0.04 + Math.cos(angle) * radius;
      const z = (resting ? 0 : Math.sin(angle) * radius) + gutterArch + liftCurl;
      positions.setXYZ(row * (cols + 1) + col, x, y, z);
    }
  }
  positions.needsUpdate = true;
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
}
