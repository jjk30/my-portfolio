import * as T from "three";

export const clamp = (v: number) => Math.min(1, Math.max(0, v));
export const ease = (v: number) => {
  const t = clamp(v);
  return t * t * (3 - 2 * t);
};
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Repeatable random numbers, so the chip looks the same on every visit. */
export function createRandom(start: number) {
  let seed = start;
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  next.reseed = (value: number) => {
    seed = value;
  };
  return next;
}

export type Paint = (g: CanvasRenderingContext2D, w: number, h: number) => void;

/** A texture drawn on a 2D canvas. */
export function paint(w: number, h: number, anisotropy: number, draw: Paint) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext("2d");
  if (!g) throw new Error("2D canvas is not available");
  draw(g, w, h);
  const texture = new T.CanvasTexture(canvas);
  texture.encoding = T.sRGBEncoding;
  texture.anisotropy = anisotropy;
  return { texture, g };
}

/** Rounded rectangle centered on the origin. */
function outline(w: number, h: number, r: number) {
  const s = new T.Shape();
  const x = w / 2;
  const y = h / 2;
  s.moveTo(-x + r, -y);
  s.lineTo(x - r, -y);
  s.absarc(x - r, -y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x, y - r);
  s.absarc(x - r, y - r, r, 0, Math.PI / 2, false);
  s.lineTo(-x + r, y);
  s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-x, -y + r);
  s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

/** A thin rounded block with beveled edges, lying flat. */
export function slab(w: number, h: number, d: number, r: number, bevel: number, material: T.Material) {
  const ring = outline(w - bevel * 2, h - bevel * 2, r)
    .getPoints(10)
    .filter((p, i, all) => p.distanceTo(all[(i + 1) % all.length]) > 1e-5);
  const geometry = new T.ExtrudeGeometry(new T.Shape(ring), {
    depth: d - bevel * 2,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments: 10,
  });
  geometry.translate(0, 0, -d / 2 + bevel);
  geometry.rotateX(-Math.PI / 2);
  return new T.Mesh(geometry, material);
}

/** three's types also allow raw GL buffers here, which these geometries never use. */
export function attribute(geometry: T.BufferGeometry, name: "position" | "uv") {
  return geometry.getAttribute(name) as T.BufferAttribute;
}

/** A flat rounded sheet that carries a picture, `y` above its parent. */
export function face(w: number, h: number, r: number, y: number, material: T.Material) {
  const geometry = new T.ShapeGeometry(outline(w, h, r), 12);
  const position = attribute(geometry, "position");
  const uv = attribute(geometry, "uv");
  for (let i = 0; i < position.count; i++) uv.setXY(i, position.getX(i) / w + 0.5, position.getY(i) / h + 0.5);
  geometry.rotateX(-Math.PI / 2);
  const mesh = new T.Mesh(geometry, material);
  mesh.position.y = y;
  return mesh;
}

export const metal = (color: number, roughness: number) =>
  new T.MeshStandardMaterial({ color, metalness: 1, roughness });

function disposeMaterial(material: T.Material) {
  for (const value of Object.values(material)) if (value instanceof T.Texture) value.dispose();
  material.dispose();
}

/** Frees the geometry, materials and textures of everything under `root`. */
export function disposeTree(root: T.Object3D) {
  root.traverse((object) => {
    if (object instanceof T.InstancedMesh) object.dispose();
    if (object instanceof T.Mesh || object instanceof T.Points) {
      object.geometry.dispose();
      const { material } = object;
      if (Array.isArray(material)) material.forEach(disposeMaterial);
      else disposeMaterial(material);
    }
  });
}
