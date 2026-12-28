import * as T from "three";
import { dayAt, getContributions, longDate, plural, subscribeContributions } from "../../contributions";
import { savedContributions, type Contributions } from "../../data";
import { attribute, clamp, createRandom, disposeTree, ease, face, metal, mix, paint, slab, type Paint } from "./kit";
import { SHADES } from "./shades";

const DESIGN = "/design/";

/* ---------- Project layers ---------- */

/** Logos in tiles.webp, six to a row. */
const TILES =
  "anthropic openai gemini nvidia python fastapi langchain langgraph postgres redis meta terraform docker k8s aws mcp prometheus grafana react lambda dynamo firebase ses eventbridge s3 cloudfront actions js youtube cpp bazel google threads lockfree".split(
    " ",
  );
const TILES_PER_ROW = 6;

type Row =
  | { mark: string; height: number; width: number; edge: number }
  | { screen: true; height: number; width: number }
  | { tiles: string; size: number };

/** One small board for each project, in the order of featuredProjects in data.ts. */
const BOARDS: Row[][] = [
  [
    { mark: "mark-slice.png", height: 0.6, width: 2.46, edge: 0xf09ac4 },
    { tiles: "anthropic openai gemini nvidia", size: 0.42 },
    { tiles: "python fastapi langchain langgraph postgres redis meta", size: 0.27 },
    { tiles: "terraform docker k8s aws mcp prometheus grafana", size: 0.27 },
  ],
  [
    { screen: true, height: 1.24, width: 2.5 },
    { tiles: "cpp bazel google threads lockfree", size: 0.44 },
  ],
  [
    { mark: "mark-sneakers.png", height: 0.62, width: 2.54, edge: 0x26262a },
    { tiles: "react lambda dynamo firebase", size: 0.46 },
    { tiles: "ses eventbridge s3 cloudfront actions docker", size: 0.34 },
  ],
  [
    { mark: "mark-gold.png", height: 1.14, width: 1.14, edge: 0xa88743 },
    { tiles: "js lambda dynamo youtube", size: 0.46 },
  ],
];
const ORDER_BOOK_LAYER = 1;
const LAYER_W = 2.86;
const LAYER_H = (LAYER_W * 900) / 1240;
const ROW_GAP = 0.11;
/** Space the resting chip needs on phones as it sways, in scene units. */
const CHIP_ROOM_W = 5.7;
const CHIP_ROOM_H = 4.7;
/** Its near corner dips, so on upright screens, where text is right below, it sits a little high. */
const CHIP_LIFT = 0.27;
/** Space a pulled-out board needs on upright screens, in scene units. */
const BOARD_ROOM_W = 5.25;
const BOARD_ROOM_H = 4.15;
/** Height of the header on small screens, in pixels. */
const HEADER = 56;

/* ---------- GitHub board ---------- */

const MAX_DAYS = 378;
/** Block height for each of GitHub's five shades, for the saved copy, which has no exact counts. */
const HEIGHTS = [0.045, 0.3, 0.62, 1, 1.45];
/** Block heights for a day with one contribution and for the busiest day. */
const LOWEST = 0.2;
const TALLEST = 1.45;
/** The height of each day's block. With exact counts, a busier day is always taller. */
function blockHeights({ levels, counts }: Contributions) {
  if (!counts) return Array.from(levels, (level) => HEIGHTS[Number(level)]);
  const most = Math.max(...counts);
  return counts.map((count) => {
    if (count <= 0) return HEIGHTS[0];
    return most > 1 ? LOWEST + (TALLEST - LOWEST) * ((count - 1) / (most - 1)) ** 0.75 : LOWEST;
  });
}
/** Tooltip text for the saved copy, which has no exact counts. */
const WORDS = ["No contributions", "A light day", "A steady day", "A busy day", "One of the busiest days"];

/* ---------- Page elements the scene follows ---------- */

function byId(id: string) {
  const element = document.getElementById(id);
  if (!element) throw new Error(`#${id} is missing`);
  return element;
}

/** Width of a contact tile, in scene units. */
const TILE = 0.92;
/** Names of the contact tiles, in the order of the rows in Contact.tsx. */
const TILE_NAMES = ["Gmail", "Phone", "LinkedIn", "GitHub", "Resume"];
/** Pointer travel, in pixels, that turns a tap into a drag. */
const DRAG = 6;
const NAME_GAP = 10;
const SCREEN_GAP = 8;

const overControl = (e: PointerEvent) => e.target instanceof Element && e.target.closest("a,button,header") !== null;

type Goal = {
  x: number;
  y: number;
  s: number;
  tilt: number;
  turn: number;
  open: number;
  /** 0 to 1: how far the chip is plugged into the GitHub board. */
  dock: number;
  slot: boolean;
  board: boolean;
  rise: number;
  boardTilt: number;
  boardTurn: number;
  end: number;
  gone: boolean;
};

/**
 * Builds the chip inside `host` and starts it. Returns a function that stops
 * everything and frees all GPU memory. Throws when WebGL is not available.
 *
 * The scene makes its own canvas each time, because a canvas whose context has
 * been released can't be used again.
 */
export function createScene(host: HTMLElement): () => void {
  const root = document.documentElement;
  const isDark = () => root.classList.contains("dark");

  const hint = byId("hint");
  const say = byId("book");
  const work = byId("projects");
  const foot = byId("contact");
  const stage = byId("yr");
  const ring = byId("orbit");
  const spot = byId("spot");
  const tip = byId("tip");
  const bar = document.querySelector("header");
  if (!bar) throw new Error("The header is missing");
  const articles = [...work.querySelectorAll("article")];
  const links = [...foot.querySelectorAll<HTMLAnchorElement>(".ways a")];
  const sayAtStart = say.textContent;

  const canvas = document.createElement("canvas");
  canvas.className = "gl";
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  host.append(canvas);

  const controller = new AbortController();
  const { signal } = controller;

  // next/font gives Geist a generated name, so read it from the page.
  const geist = getComputedStyle(host).getPropertyValue("--font-geist").trim();
  const FONT = geist ? `${geist}, Arial` : "Arial";

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(28, 1, 0.1, 60);
  camera.position.z = 16;

  // Soft boxes, seen only as reflections on the metal.
  const studio = new T.Scene();
  studio.background = new T.Color(0x3a3a3f);
  for (const [x, y, z, w, h, p] of [
    [-5, 9, 1, 4, 5, 5],
    [5, 8, 6, 1.4, 7, 4],
    [-9, 2, 4, 3, 9, 4],
    [9, 3, 2, 2, 8, 6],
    [0, -8, 4, 10, 2, 1.4],
    [-3, 5, 10, 1.6, 5, 3.4],
  ]) {
    const box = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ color: new T.Color(p, p, p), side: T.DoubleSide }),
    );
    box.position.set(x, y, z);
    box.lookAt(0, 0, 0);
    studio.add(box);
  }
  const reflections = new T.PMREMGenerator(renderer);
  const environment = reflections.fromScene(studio, 0.03);
  scene.environment = environment.texture;
  reflections.dispose();
  disposeTree(studio);
  const key = new T.DirectionalLight(0xffffff, 0.75);
  key.position.set(-4, 8, 7);
  scene.add(key);

  const random = createRandom(30);
  const anisotropy = renderer.capabilities.getMaxAnisotropy();
  const picture = (w: number, h: number, draw: Paint) => paint(w, h, anisotropy, draw);
  const loader = new T.TextureLoader();
  const load = (file: string) => {
    const texture = loader.load(DESIGN + file);
    texture.encoding = T.sRGBEncoding;
    texture.anisotropy = anisotropy;
    return texture;
  };

  const world = new T.Group();
  const pose = new T.Group();
  world.add(pose);
  scene.add(world);

  const part = (y0: number, gap: number) => {
    const group = new T.Group();
    pose.add(group);
    return { group, y0, gap };
  };

  /* ---------- 1. Substrate: routed board, capacitors and a gold pin grid ---------- */

  const base = part(-0.2, -2.5);
  const traces: [number, number][][] = [];
  for (let side = 0; side < 4; side++) {
    for (let i = 0; i < 26; i++) {
      const a = (i - 12.5) / 12.5;
      const end = a * 1.85;
      const start = a * 0.72;
      const k = 0.95 + Math.abs(Math.abs(a) - 0.5) * 0.7;
      const points = [
        [start, 0.86],
        [start, k],
        [end, k + Math.abs(end - start)],
        [end, 1.93],
      ].map(([x, y]) => [x, Math.min(y, 1.93)]);
      traces.push(
        points.map(([x, y]): [number, number] =>
          side === 0 ? [x, y] : side === 1 ? [y, -x] : side === 2 ? [-x, -y] : [-y, x],
        ),
      );
    }
  }
  const routes = picture(2048, 2048, (g, w) => {
    g.fillStyle = "#101513";
    g.fillRect(0, 0, w, w);
    const at = ([x, y]: [number, number]): [number, number] => [(x / 4 + 0.5) * w, (0.5 - y / 4) * w];
    g.strokeStyle = "#b8924a";
    g.lineWidth = 7;
    g.lineJoin = "round";
    g.fillStyle = "#d9b265";
    for (const trace of traces) {
      g.beginPath();
      trace.forEach((p, i) => (i ? g.lineTo(...at(p)) : g.moveTo(...at(p))));
      g.stroke();
      const [x, y] = at(trace[3]);
      g.beginPath();
      g.arc(x, y, 13, 0, 7);
      g.fill();
    }
    g.beginPath();
    g.moveTo(40, w - 40);
    g.lineTo(130, w - 40);
    g.lineTo(40, w - 130);
    g.fill();
  });
  base.group.add(
    slab(4, 4, 0.16, 0.08, 0.02, new T.MeshStandardMaterial({ color: 0x141917, roughness: 0.55, metalness: 0.2 })),
    face(
      3.94,
      3.94,
      0.07,
      0.083,
      new T.MeshStandardMaterial({ map: routes.texture, roughness: 0.6, metalness: 0.15 }),
    ),
  );

  const matrix = new T.Matrix4();
  const pinSpots: [number, number][] = [];
  for (let i = 0; i < 18; i++) {
    for (let j = 0; j < 18; j++) {
      if (!(i > 5 && i < 12 && j > 5 && j < 12)) pinSpots.push([(i - 8.5) * 0.212, (j - 8.5) * 0.212]);
    }
  }
  const pins = new T.InstancedMesh(
    new T.CylinderGeometry(0.036, 0.022, 0.2, 10),
    metal(0xe0b050, 0.25),
    pinSpots.length,
  );
  pinSpots.forEach(([x, z], i) => pins.setMatrixAt(i, matrix.makeTranslation(x, -0.17, z)));
  base.group.add(pins);

  const capacitors = new T.InstancedMesh(
    new T.BoxGeometry(0.13, 0.07, 0.07),
    new T.MeshStandardMaterial({ color: 0xb9a88c, roughness: 0.5, metalness: 0.3 }),
    44,
  );
  for (let i = 0; i < 44; i++) {
    const s = i % 4;
    const a = (Math.floor(i / 4) - 5) * 0.16;
    const d = s < 2 ? 1.82 : -1.82;
    const facing = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), s % 2 ? Math.PI / 2 : 0);
    capacitors.setMatrixAt(
      i,
      matrix.compose(new T.Vector3(s % 2 ? d : a, 0.115, s % 2 ? a : d), facing, new T.Vector3(1, 1, 1)),
    );
  }
  base.group.add(capacitors);

  // Signals running along the traces
  const SIGNALS = 60;
  const signalAt = new Float32Array(SIGNALS * 3);
  const signalGeometry = new T.BufferGeometry();
  signalGeometry.setAttribute("position", new T.BufferAttribute(signalAt, 3));
  const runners = Array.from({ length: SIGNALS }, () => ({
    trace: Math.floor(random() * traces.length),
    progress: random(),
    speed: 0.25 + random() * 0.5,
  }));
  const spark = picture(64, 64, (g) => {
    const glow = g.createRadialGradient(32, 32, 2, 32, 32, 32);
    glow.addColorStop(0, "#fff");
    glow.addColorStop(0.3, "#ffe2a0");
    glow.addColorStop(1, "rgba(255,190,80,0)");
    g.fillStyle = glow;
    g.fillRect(0, 0, 64, 64);
  });
  const signals = new T.Points(
    signalGeometry,
    new T.PointsMaterial({
      map: spark.texture,
      size: 0.17,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      toneMapped: false,
    }),
  );
  signals.position.y = 0.1;
  signals.frustumCulled = false;
  base.group.add(signals);

  /* ---------- 2. Silicon die, with the rainbow sheen of a real one ---------- */

  const die = part(-0.07, -1.75);
  const plan = picture(1024, 1024, (g, w) => {
    g.fillStyle = "#7d828c";
    g.fillRect(0, 0, w, w);
    const cut = (x: number, y: number, a: number, b: number, n: number) => {
      if (n && a * b > 9000) {
        const f = 0.35 + random() * 0.3;
        if (a > b) {
          cut(x, y, a * f, b, n - 1);
          cut(x + a * f, y, a * (1 - f), b, n - 1);
        } else {
          cut(x, y, a, b * f, n - 1);
          cut(x, y + b * f, a, b * (1 - f), n - 1);
        }
        return;
      }
      g.fillStyle = `hsl(${200 + random() * 60} ${8 + random() * 16}% ${30 + random() * 32}%)`;
      g.fillRect(x + 3, y + 3, a - 6, b - 6);
      g.fillStyle = "rgba(255,255,255,.14)";
      const step = 7 + Math.floor(random() * 3) * 5;
      if (random() < 0.7) for (let k = x + 8; k < x + a - 8; k += step) g.fillRect(k, y + 8, 2, b - 16);
      else for (let k = y + 8; k < y + b - 8; k += step) g.fillRect(x + 8, k, a - 16, 2);
    };
    cut(24, 24, w - 48, w - 48, 6);
  });
  const silicon = new T.MeshPhysicalMaterial({ map: plan.texture, metalness: 1, roughness: 0.26 });
  silicon.iridescence = 1;
  silicon.iridescenceIOR = 1.9;
  silicon.iridescenceThicknessRange = [260, 420];
  die.group.add(slab(1.7, 1.7, 0.09, 0.03, 0.01, metal(0x5a5d66, 0.3)), face(1.68, 1.68, 0.03, 0.047, silicon));

  /* ---------- 3. Lid, laser marked ---------- */

  const lid = part(0.16, 2.35);
  const mark = picture(1024, 1024, () => {});
  /** Only the letters, on black. It lights them, so the metal doesn't dull their colors. */
  const markGlow = picture(1024, 1024, () => {});
  const drawLid = () => {
    const { g } = mark;
    const { g: glow } = markGlow;
    const w = 1024;
    const grain = createRandom(77); // its own numbers, so every draw is the same
    g.fillStyle = "#17181b";
    g.fillRect(0, 0, w, w);
    for (let i = 0; i < 1400; i++) {
      g.fillStyle = `rgba(${grain() < 0.5 ? "255,255,255" : "0,0,0"},${grain() * 0.05})`;
      g.fillRect(0, grain() * w, w, 1 + grain() * 2);
    }

    glow.fillStyle = "#000";
    glow.fillRect(0, 0, w, w);
    const name = "JJ30";
    for (const layer of [g, glow]) {
      layer.font = `700 330px ${FONT}`;
      layer.letterSpacing = "-18px";
      for (let i = 0; i < name.length; i++) {
        layer.fillStyle = i === 1 ? "#00bfe6" : "#ffffff"; // close to #22d3ee once lit
        // Counts the kerning between this letter and the one before it
        const x = layer.measureText(name.slice(0, i + 1)).width - layer.measureText(name[i]).width;
        layer.fillText(name[i], 92 + x, 470);
      }
      layer.letterSpacing = "0px";
    }

    g.fillStyle = "#c4c5ca";
    g.font = `500 54px ${FONT}`;
    ["Jishnu Janardanan", "Computer Engineering", "Illinois Tech, 2026", "Chicago, IL"].forEach((line, i) =>
      g.fillText(line, 104, 612 + i * 74),
    );
    for (let i = 0; i < 9; i++) {
      for (let j = 0; j < 9; j++) {
        if (i === 0 || j === 8 || grain() < 0.5) g.fillRect(760 + i * 17, 770 + j * 17, 17, 17);
      }
    }
    mark.texture.needsUpdate = true;
    markGlow.texture.needsUpdate = true;
  };
  drawLid();
  random.reseed(792890544); // the order book below starts from here
  const rim = slab(3.42, 3.42, 0.1, 0.16, 0.03, metal(0x3a3b41, 0.34));
  rim.position.y = -0.07;
  lid.group.add(
    rim,
    slab(3.05, 3.05, 0.2, 0.14, 0.045, metal(0x2b2c31, 0.27)),
    face(
      2.95,
      2.95,
      0.11,
      0.102,
      new T.MeshStandardMaterial({
        map: mark.texture,
        metalness: 0.95,
        roughness: 0.36,
        emissive: 0xffffff,
        emissiveMap: markGlow.texture,
        emissiveIntensity: 0.3,
      }),
    ),
  );

  /* ---------- 4. One layer for each project ---------- */

  const screen = picture(1240, 615, () => {});
  const tileMaterial = new T.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.35,
    metalness: 0,
    envMapIntensity: 0.8,
  });
  const tileTop = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  const logoMaterial = new T.MeshBasicMaterial({ map: load("tiles.webp"), transparent: true, toneMapped: false });

  const logoTile = (name: string, size: number) => {
    const tile = new T.Group();
    const n = TILES.indexOf(name);
    const column = n % TILES_PER_ROW;
    const row = Math.floor(n / TILES_PER_ROW);
    const rows = Math.ceil(TILES.length / TILES_PER_ROW);
    tile.add(slab(size, size, 0.09, size * 0.2, 0.014, tileMaterial));
    tile.add(face(size - 0.03, size - 0.03, size * 0.19, 0.0465, tileTop));
    const geometry = new T.PlaneGeometry(size * 0.8, size * 0.8);
    const uv = attribute(geometry, "uv");
    for (let i = 0; i < 4; i++) {
      uv.setXY(i, (column + uv.getX(i)) / TILES_PER_ROW, 1 - (row + 1 - uv.getY(i)) / rows);
    }
    geometry.rotateX(-Math.PI / 2);
    const logo = new T.Mesh(geometry, logoMaterial);
    logo.position.y = 0.05;
    logo.renderOrder = 2;
    tile.add(logo);
    return tile;
  };

  const markTile = (map: T.Texture, h: number, w: number, color: number) => {
    const tile = new T.Group();
    const round = h === w;
    tile.add(
      slab(
        w,
        h,
        0.12,
        round ? h / 2 - 0.02 : 0.13,
        0.016,
        new T.MeshStandardMaterial({ color, roughness: 0.35, metalness: round ? 0.7 : 0 }),
      ),
      face(
        w - 0.032,
        h - 0.032,
        round ? (h - 0.033) / 2 : 0.12,
        0.0615,
        new T.MeshBasicMaterial({ map, toneMapped: false }),
      ),
    );
    return tile;
  };

  const layers = BOARDS.map((rows, i) => {
    const group = new T.Group();
    const tiles: T.Group[] = [];
    world.add(group);
    group.add(slab(LAYER_W + 0.05, LAYER_H + 0.05, 0.045, 0.1, 0.012, metal(0x8d8f96, 0.3)));

    const heightOf = (row: Row) => ("tiles" in row ? row.size : row.height);
    const total = rows.reduce((sum, row) => sum + heightOf(row), 0) + (rows.length - 1) * ROW_GAP;
    let z = -total / 2;

    // Places the tiles and returns the points where the printed wires meet each row.
    const ports = rows.map((row): [number, number][] => {
      const height = heightOf(row);
      const y = z + height / 2;
      z += height + ROW_GAP;

      if (!("tiles" in row)) {
        const tile =
          "mark" in row
            ? markTile(load(row.mark), row.height, row.width, row.edge)
            : markTile(screen.texture, row.height, row.width, 0x77797f);
        tile.position.set(0, 0.075, y);
        group.add(tile);
        tiles.push(tile);
        return Array.from({ length: 5 }, (_, n) => [((n - 2) * row.width) / 5.6, y]);
      }

      const { size } = row;
      const names = row.tiles.split(" ");
      const gap =
        names.length < 3 ? 0.3 : Math.min(0.16, (LAYER_W - 0.3 - names.length * size) / (names.length - 1));
      const width = names.length * size + (names.length - 1) * gap;
      return names.map((name, n) => {
        const tile = logoTile(name, size);
        const x = -width / 2 + size / 2 + n * (size + gap);
        tile.position.set(x, 0.06, y);
        group.add(tile);
        tiles.push(tile);
        return [x, y];
      });
    });

    const wiring = picture(1240, 900, (c, w, h) => {
      c.fillStyle = "#141917";
      c.fillRect(0, 0, w, h);
      c.strokeStyle = "#b8924a";
      c.fillStyle = "#d9b265";
      c.lineWidth = 4;
      c.lineJoin = "round";
      const toX = (x: number) => (x / LAYER_W + 0.5) * w;
      const toY = (y: number) => (y / LAYER_H + 0.5) * h;
      const wire = (points: [number, number][]) => {
        c.beginPath();
        points.forEach(([x, y], n) => (n ? c.lineTo(toX(x), toY(y)) : c.moveTo(toX(x), toY(y))));
        c.stroke();
        const [endX, endY] = points[points.length - 1];
        c.beginPath();
        c.arc(toX(endX), toY(endY), 8, 0, 7);
        c.fill();
      };
      for (let r = 0; r + 1 < ports.length; r++) {
        for (const [x, y] of ports[r + 1]) {
          const from = ports[r].reduce((a, b) => (Math.abs(b[0] - x) < Math.abs(a[0] - x) ? b : a));
          const middle = (from[1] + y) / 2;
          for (const d of [-0.05, 0.05]) {
            wire([
              [from[0] + d, from[1]],
              [from[0] + d, middle],
              [x + d, middle],
              [x + d, y],
            ]);
          }
        }
      }
      for (let n = 0; n < 34; n++) {
        const x = (n - 16.5) * 0.08;
        wire([
          [x, ports[0][0][1]],
          [x, -LAYER_H / 2 + 0.09],
        ]);
        wire([
          [x, ports[ports.length - 1][0][1]],
          [x, LAYER_H / 2 - 0.09],
        ]);
      }
    });
    group.add(
      face(LAYER_W, LAYER_H, 0.09, 0.0236, new T.MeshBasicMaterial({ map: wiring.texture, toneMapped: false })),
    );
    return { group, tiles, y0: 0.02 + (3 - i) * 0.012, gap: 1.3 - i * 0.78, shown: 0 };
  });

  // The exchange layer runs a small order book
  const sum = (orders: number[]) => orders.reduce((a, b) => a + b, 0);
  const depth = (i: number) => 5 + Math.abs(i - 11.5) * 1.35;
  const order = () => 1 + Math.floor(random() * 3);
  const book = Array.from({ length: 24 }, (_, i) => {
    const orders: number[] = [];
    while (sum(orders) < depth(i)) orders.push(order());
    return orders;
  });
  const drawBook = () => {
    const { g } = screen;
    const text = (label: string, x: number, y: number, align: CanvasTextAlign) => {
      g.textAlign = align;
      g.fillText(label, x, y);
    };
    g.fillStyle = "#111113";
    g.fillRect(0, 0, 1240, 615);
    g.font = `600 42px ${FONT}`;
    g.fillStyle = "#f5f5f7";
    text("Order book", 62, 84, "left");
    text("100.00", 1178, 84, "right");
    book.forEach((orders, i) => {
      let y = 534;
      g.fillStyle = i < 12 ? "#f5f5f7" : "#6f6f76";
      for (const amount of orders) {
        const h = amount * 17.5 - 4;
        g.fillRect(62 + i * 46.6, y - h, 41, h);
        y -= h + 4;
      }
    });
    g.fillStyle = "#a1a1a6";
    g.font = `500 32px ${FONT}`;
    text("Buyers", 62, 584, "left");
    text("Sellers", 1178, 584, "right");
    screen.texture.needsUpdate = true;
  };
  const tick = () => {
    let i = book.findIndex((orders) => sum(orders) < 2);
    if (i < 0) i = Math.floor(random() * 24);
    if (sum(book[i]) < depth(i) + 1) book[i].push(order());
    else book[i].shift();
    drawBook();
  };
  const trade = () => {
    const prices = 2 + Math.floor(random() * 4);
    let bought = 0;
    for (let i = 12; i < 12 + prices; i++) {
      bought += sum(book[i]);
      book[i] = [];
    }
    drawBook();
    say.textContent = `You bought ${bought} from 100.01 to 100.0${prices}, best price first. Tap to go again.`;
  };
  drawBook();

  /* ---------- 5. The year of commits: a memory board that the chip plugs into ---------- */

  const year = new T.Group();
  const plate = new T.Group();
  scene.add(year);
  year.add(plate);
  const cells = new T.InstancedMesh(
    new T.BoxGeometry(0.166, 1, 0.166).translate(0, 0.5, 0),
    new T.MeshStandardMaterial({ roughness: 0.75, metalness: 0, envMapIntensity: 0.62, toneMapped: false }),
    MAX_DAYS,
  );
  cells.frustumCulled = false;
  year.add(cells);

  const linear = (color: string) => new T.Color(color).convertSRGBToLinear();
  const tones = { light: SHADES.light.map(linear), dark: SHADES.dark.map(linear) };
  const white = new T.Color(1, 1, 1);
  const tone = new T.Color();
  const dock = new T.Vector3();
  const lift = new Float32Array(MAX_DAYS);
  const tall = new Float32Array(MAX_DAYS).fill(-1);
  const glow = new Float32Array(MAX_DAYS);
  let spots: [x: number, z: number, week: number][] = [];
  let git = savedContributions;
  let heights = blockHeights(git);
  /** How many strips the board is drawn in: 1, or 2 on small screens. 0 asks for a redraw. */
  let strips = 0;

  const layYear = (wanted: 1 | 2) => {
    const dark = isDark();
    const two = wanted === 2;
    const P = 0.2;
    const weeks = two ? 27 : 53;
    const W = two ? 5.75 : 13.3;
    const D = two ? 6.3 : 2.5;
    const x0 = two ? -2.6 : -4.1;
    const z0 = two ? [-0.55, 1.45] : [-0.72];
    strips = wanted;
    cells.count = git.levels.length;
    disposeTree(plate);
    plate.clear();
    dock.set(two ? 0 : -5.45, 0.15, two ? -1.85 : -0.1);
    spots = Array.from(git.levels, (_, i) => {
      const week = Math.floor(i / 7);
      return [x0 + (week % weeks) * P, z0[Math.floor(week / weeks)] + (i % 7) * P, week];
    });

    const px = 150;
    const print = picture(Math.round(W * px), Math.round(D * px), (g, w, h) => {
      const toX = (x: number) => (x + W / 2) * px;
      const toZ = (z: number) => (z + D / 2) * px;
      g.fillStyle = dark ? "#121315" : "#f3f3f5";
      g.fillRect(0, 0, w, h);
      g.strokeStyle = "#c79a4b";
      g.lineWidth = 4;
      g.lineCap = "round";
      for (let k = 0; k < 14; k++) {
        g.beginPath();
        if (two) {
          const x = -0.78 + k * 0.12;
          g.moveTo(toX(x), toZ(-1.2));
          g.lineTo(toX(x), toZ(-1));
          g.lineTo(toX(x * 2.6), toZ(-0.78));
        } else {
          const z = -0.86 + k * 0.117;
          g.moveTo(toX(-4.75), toZ(z));
          g.lineTo(toX(-4.3), toZ(z));
        }
        g.stroke();
      }
      g.fillStyle = dark ? "#a1a1a6" : "#66666b";
      g.font = `500 30px ${FONT}`;
      let previous = 11;
      for (let week = 0; week < 53; week++) {
        // The last week may be cut short: go by its last real day, not a future one.
        const day = dayAt(git.start, Math.min(week * 7 + 6, git.levels.length - 1));
        const spot = spots[week * 7];
        if (day.getMonth() !== previous && week && spot) {
          g.fillText(day.toLocaleString("en-US", { month: "short" }), toX(spot[0]) - 12, toZ(spot[1] + 1.52));
        }
        previous = day.getMonth();
      }
    });
    plate.add(
      slab(
        W,
        D,
        0.14,
        0.14,
        0.02,
        new T.MeshStandardMaterial({ color: dark ? 0x1c1d20 : 0xd5d6da, roughness: 0.4, metalness: 0.5 }),
      ),
      face(
        W - 0.05,
        D - 0.05,
        0.12,
        0.0725,
        new T.MeshBasicMaterial({ map: print.texture, toneMapped: false }),
      ),
    );
    plate.position.y = -0.07;
  };

  // New data: the days that grew light up, and today's block rises.
  const updateYear = () => {
    const old = git;
    git = getContributions();
    if (git === old) return;
    heights = blockHeights(git);
    const shift = Math.round((dayAt(git.start, 0).getTime() - dayAt(old.start, 0).getTime()) / 864e5);
    const was = tall.slice();
    // The saved copy has no counts, so compare shades with shades.
    const before = old.counts ?? Array.from(old.levels, Number);
    const after = (old.counts && git.counts) ?? Array.from(git.levels, Number);
    for (let i = 0; i < git.levels.length; i++) {
      const k = i + shift;
      const known = k >= 0 && k < old.levels.length;
      tall[i] = known ? was[k] : 0.03;
      glow[i] = after[i] > (known ? before[k] : 0) ? 1 : 0;
    }
    strips = 0;
  };
  const unsubscribe = subscribeContributions(updateYear);
  updateYear();

  let paintedDark = isDark();
  const themeObserver = new MutationObserver(() => {
    if (isDark() === paintedDark) return;
    paintedDark = isDark();
    strips = 0;
  });
  themeObserver.observe(root, { attributes: true, attributeFilter: ["class"] });

  // Canvas text needs the real font: paint again once it is ready.
  void document.fonts.load(`700 40px ${FONT}`).then(() => {
    if (signal.aborted) return;
    drawLid();
    drawBook();
  });
  void document.fonts.ready.then(() => {
    strips = 0;
  });

  /* ---------- 6. Contact tiles that orbit the chip at the end of the page ---------- */

  const contactMaterial = new T.MeshBasicMaterial({ map: load("contact.webp"), transparent: true, toneMapped: false });
  const cards = links.map((_, i) => {
    const group = new T.Group();
    group.visible = false;
    world.add(group);
    group.add(slab(TILE, TILE, 0.12, TILE * 0.2, 0.018, tileMaterial));
    group.add(face(TILE - 0.04, TILE - 0.04, TILE * 0.18, 0.0615, tileTop));
    const geometry = new T.PlaneGeometry(TILE * 0.72, TILE * 0.72);
    const uv = attribute(geometry, "uv");
    for (let k = 0; k < 4; k++) uv.setX(k, (i + uv.getX(k)) / links.length);
    geometry.rotateX(-Math.PI / 2);
    const icon = new T.Mesh(geometry, contactMaterial);
    icon.position.y = 0.066;
    group.add(icon);
    return { group, big: 0 };
  });

  // Pointing at a row brings its tile to the front. Pointing at a tile holds
  // the ring still, so it can be clicked.
  let near = -1;
  let phase = 0;
  let hold = false;
  const pick = (i: number, fromTile = false) => {
    near = i;
    hold = fromTile;
    links.forEach((link, n) => link.parentElement?.classList.toggle("on", n === i));
  };
  links.forEach((link, i) => {
    link.addEventListener("pointerenter", () => pick(i), { signal });
    link.addEventListener("pointerleave", () => pick(-1), { signal });
    link.addEventListener("focus", () => pick(i), { signal });
    link.addEventListener("blur", () => pick(-1), { signal });
  });

  /* ---------- Scroll drives the pose ---------- */

  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  let vw = 1;
  let vh = 1;
  let uw = 1;
  let uh = 1;
  /** Upright phones and small tablets, where the boards sit above the project text. */
  const upright = window.matchMedia("(max-width: 1040px) and (orientation: portrait)");
  let narrow = false;
  /** On upright screens, how far down a project's text starts. */
  let textTop = 0;
  let density = 0;
  const resize = () => {
    // The canvas is as tall as the screen with the browser bars hidden, so the
    // chip doesn't jump when they slide away. It has no size while hidden.
    const wasHidden = canvas.hidden;
    canvas.hidden = false;
    const width = root.clientWidth;
    const height = canvas.clientHeight || window.innerHeight;
    canvas.hidden = wasHidden;
    narrow = upright.matches;
    textTop = parseFloat(getComputedStyle(articles[0]).paddingTop);

    const ratio = Math.min(window.devicePixelRatio, 2);
    if (width === vw && height === vh && ratio === density) return;
    vw = width;
    vh = height;
    density = ratio;
    renderer.setPixelRatio(ratio);
    renderer.setSize(vw, vh, false);
    camera.aspect = vw / vh;
    camera.updateProjectionMatrix();
    uh = 2 * camera.position.z * Math.tan((camera.fov * Math.PI) / 360);
    uw = uh * camera.aspect;
  };
  window.addEventListener("resize", resize, { signal });
  // Safari updates this only after the resize event, so turning a tablet needs a second look.
  upright.addEventListener("change", resize, { signal });
  resize();

  const goal = (): Goal => {
    const w = work.getBoundingClientRect();
    const f = foot.getBoundingClientRect();
    const b = stage.getBoundingClientRect();
    const into = ease(1 - (w.top - vh * 0.08) / (vh * 0.8));
    const out = ease((vh * 0.95 - w.bottom) / (vh * 0.75));
    const end = ease(1 - f.top / (vh * 0.8));
    const rest = { x: uw * 0.05, y: -uh * 0.1, s: Math.min(1, uw / 9.4) };
    const show = { x: uw * 0.225, y: 0, s: Math.min(0.92, uw / 13) };

    // Phones: rest in the space kept for the chip, then, on upright ones, fill
    // the space between the header and the project's text.
    const p = spot.getBoundingClientRect();
    const unit = uh / vh;
    if (p.width > 0 && !p.height) {
      // Above 860px: rest in the middle, under the name, and stay there as the page scrolls.
      rest.x = 0;
      rest.y = (0.5 - (p.top + window.scrollY) / vh) * uh;
      rest.s = p.width / vh;
    }
    if (p.height > 0) {
      rest.x = ((p.left + p.width / 2) / vw - 0.5) * uw;
      rest.s = Math.min((p.width * unit) / CHIP_ROOM_W, (p.height * unit) / CHIP_ROOM_H, 1);
      rest.y = (0.5 - (p.top + p.height / 2) / vh) * uh + (narrow ? CHIP_LIFT * rest.s : 0);
      show.y = -(HEADER / 2) * unit;
    }
    if (narrow) {
      const room = textTop - HEADER;
      show.x = 0;
      show.y = (0.5 - (HEADER + room * 0.54) / vh) * uh;
      show.s = Math.min(((vw - 32) * unit) / BOARD_ROOM_W, (room * unit) / BOARD_ROOM_H, 1.2);
    }

    const g: Goal = {
      x: mix(rest.x, show.x, into),
      y: mix(rest.y, show.y, into) + out * uh * 1.05,
      s: mix(rest.s, show.s, into),
      tilt: mix(0.86, 0.42, into) + out * 0.7,
      turn: mix(-0.5, -0.7, into) + out * 3.4,
      open: into * (1 - ease(out * 1.7)),
      dock: 0,
      slot: false,
      board: b.top < vh * 1.2 && b.bottom > -vh * 0.3,
      rise: 0,
      boardTilt: narrow ? 0.95 : 0.78,
      boardTurn: narrow ? 0 : -0.2,
      end,
      gone: false,
    };

    // Drop onto the memory board while its section is on screen.
    if (g.board) {
      const s = narrow ? uw / 6.6 : Math.min(1.15, uw / 14.6);
      g.dock = ease((vh * (narrow ? 0.8 : 0.62) - b.top) / (vh * 0.38));
      g.rise = clamp((vh * 0.72 - b.top) / (vh * 0.62));
      year.scale.setScalar(s);
      year.position.set(0, (0.5 - (b.top + b.height * 0.52) / vh) * uh, 0);
      if (g.dock > 0) {
        g.s = s * 0.46;
        g.tilt = g.boardTilt;
        g.turn = g.boardTurn + (1 - g.dock) * 3;
        g.open = 0;
        g.slot = true;
      }
    }

    if (end > 0) {
      const c = ring.getBoundingClientRect();
      g.x = ((c.left + c.width / 2) / vw - 0.5) * uw;
      g.y = (0.5 - (c.top + c.height / 2) / vh) * uh;
      g.s = Math.min(((c.width / vw) * uw) / 6.7, ((c.height / vh) * uh) / 5.2, 1);
      g.tilt = mix(-0.6, 0.8, end);
      g.turn = mix(-3.6, -0.45, end);
      g.open = 0.1 * end;
    }
    g.gone = out >= 1 && end <= 0 && !g.board;
    return g;
  };

  const cur = { x: 0, y: -uh, z: 0, s: 0.6, tilt: -1.2, turn: -7, open: 0 };
  const spin = { x: 0, y: 0, vx: 0, vy: 0 };
  const mouse = { x: 0, y: 0 };
  let held: { id: number; x: number; y: number; t: number; far: number } | null = null;
  let hovered = -1;
  let last = performance.now();
  let lastTick = 0;
  let clock = 0;
  let idle = 0;
  let kick = 0;
  let first = true;
  let activeLayer = -1;

  // Reused every frame
  const quatA = new T.Quaternion();
  const quatB = new T.Quaternion();
  const vecA = new T.Vector3();
  const vecB = new T.Vector3();
  const euler = new T.Euler();

  const moveBoard = (g: Goal, dt: number, k: number, still: boolean) => {
    const wanted = narrow ? 2 : 1;
    if (strips !== wanted) layYear(wanted);
    // On upright screens the board is almost as wide as the window, so it leans less toward the pointer.
    const lean = narrow ? 0.02 : 0.16;
    year.quaternion
      .setFromEuler(euler.set(g.boardTilt + spin.x + mouse.y * 0.1, 0, 0))
      .multiply(quatB.setFromEuler(euler.set(0, g.boardTurn + spin.y + mouse.x * lean, 0)));

    if (g.slot) {
      if (g.dock < 0.05) {
        cur.x = -uw;
        cur.y = 0;
        cur.s = g.s;
      }
      vecA.copy(dock).multiplyScalar(year.scale.x).applyQuaternion(year.quaternion).add(year.position);
      const away = 1 - g.dock;
      const stick = g.dock > 0.98 ? 1 : k;
      cur.x = mix(cur.x, vecA.x - away * uw * 0.8, stick);
      cur.y = mix(cur.y, vecA.y + away * uh * 0.12, stick);
      cur.z = vecA.z * g.dock;
      for (const n of ["s", "tilt", "turn", "open"] as const) cur[n] = mix(cur[n], g[n], Math.min(1, k * 1.8));
    }

    const palette = isDark() ? tones.dark : tones.light;
    const sweep = still ? -99 : ((clock * 14) % 95) - 8;
    const lastDay = git.levels.length - 1;
    for (let i = 0; i <= lastDay; i++) {
      const [x, z, week] = spots[i];
      const level = Number(git.levels[i]);
      const today = i === lastDay && !still ? 0.5 + 0.5 * Math.sin(clock * 3) : 0;
      const grow = still ? 1 : ease(g.rise * 2.1 - (week / 53) * 1.1);
      const wave = Math.exp(-((week - sweep) ** 2) / 5);
      lift[i] = mix(lift[i], i === hovered ? 1 : 0, 1 - Math.exp(-dt * 14));
      tall[i] = tall[i] < 0 ? heights[i] : mix(tall[i], heights[i], 1 - Math.exp(-dt * 3));
      if (g.rise > 0.9) glow[i] *= Math.exp(-dt * 0.5);
      const h = 0.03 + (tall[i] - 0.03) * grow * (1 + wave * (level ? 0.16 : 1.2)) + lift[i] * 0.16;
      cells.setMatrixAt(i, matrix.makeScale(1, h, 1).setPosition(x, 0, z));
      const light = wave * 0.22 + lift[i] * 0.4 + glow[i] * 0.55 + today * 0.22;
      cells.setColorAt(i, tone.copy(palette[level]).lerp(white, Math.min(0.55, light)));
    }
    cells.instanceMatrix.needsUpdate = true;
    if (cells.instanceColor) cells.instanceColor.needsUpdate = true;
  };

  const moveLayers = (dt: number, still: boolean) => {
    let best = 0;
    activeLayer = -1;
    articles.forEach((article, i) => {
      const r = article.getBoundingClientRect();
      const away = Math.abs(narrow ? r.top / vh + 0.08 : (r.top + r.height / 2 - vh / 2) / vh);
      const wanted = ease((0.62 - away) / 0.34) * ease((cur.open - 0.3) / 0.5);
      layers[i].shown = mix(layers[i].shown, wanted, still ? 1 : 1 - Math.exp(-dt * 9));
      if (wanted > best && wanted > 0.5) {
        best = wanted;
        activeLayer = i;
      }
    });
    const shown = Math.max(...layers.map((layer) => layer.shown));
    const open = cur.open + kick * 0.12;
    pose.position.set(0, 0, -3.4 * shown);
    pose.scale.setScalar(1 - 0.06 * shown);
    for (const p of [base, die, lid]) p.group.position.y = p.y0 + p.gap * open;

    layers.forEach(({ group, tiles, y0, gap, shown: t }, i) => {
      group.visible = open > 0.02;
      // From its place in the stack, in an arc, to the front of the screen
      vecA
        .set(0, y0 + gap * open, 0)
        .multiplyScalar(pose.scale.x)
        .applyQuaternion(pose.quaternion)
        .add(pose.position);
      vecB.set(0, 0, 2.6);
      group.position.lerpVectors(vecA, vecB, t);
      group.position.x += Math.sin(t * Math.PI) * 0.9 * (i % 2 ? -1 : 1) * 0.6;
      quatA.setFromEuler(euler.set(Math.PI / 2 - 0.1 + mouse.y * 0.16 + spin.x, 0, 0));
      quatA.premultiply(quatB.setFromEuler(euler.set(0, -0.3 + mouse.x * 0.3 + spin.y, -0.03)));
      group.quaternion.slerpQuaternions(pose.quaternion, quatA, t);
      tiles.forEach((tile, n) => {
        const up = ease(t * 2.2 - (n / tiles.length) * 1.1);
        const float = still ? 0 : up * Math.sin(clock * 2 - n * 0.7) * 0.025;
        tile.position.y = 0.06 * Math.min(1, open * 4) + up * 0.1 + float;
      });
      group.scale.setScalar(mix(0.98, narrow ? 1.5 : 1.36, t));
    });
    return open;
  };

  const moveCards = (g: Goal, dt: number, still: boolean) => {
    const visible = g.end > 0.02;
    for (const { group } of cards) group.visible = visible;
    if (!visible) return;

    const turn = (Math.PI * 2) / cards.length;
    if (near < 0) {
      phase += still ? 0 : dt * 0.32;
    } else if (!hold) {
      const front = Math.PI / 2 - near * turn;
      const left = Math.atan2(Math.sin(front - phase), Math.cos(front - phase));
      phase += left * (still ? 1 : 1 - Math.exp(-dt * 6));
    }
    const radius = 2.95 * ease(g.end * 1.3 - 0.3);
    cards.forEach((card, i) => {
      const a = phase + spin.y * 0.5 + i * turn;
      card.big = mix(card.big, i === near ? 1 : 0, 1 - Math.exp(-dt * 8));
      card.group.position.set(
        Math.cos(a) * radius,
        -Math.sin(a) * 1.45 + 0.15 + Math.cos(a) * 0.35 + (still ? 0 : Math.sin(clock * 1.6 + i) * 0.06),
        Math.sin(a) * 2.3 + card.big * 0.4,
      );
      card.group.quaternion
        .setFromEuler(euler.set(Math.PI / 2 - 0.12, 0, 0))
        .premultiply(quatB.setFromEuler(euler.set(0, Math.cos(a) * 0.45 + mouse.x * 0.2, 0)));
      card.group.scale.setScalar(0.3 + 0.7 * g.end + card.big * 0.45);
    });
  };

  // The name of the nearest tile. The links already have names, so screen readers skip this one.
  const label = document.createElement("div");
  label.className = "tile-name";
  label.setAttribute("aria-hidden", "true");
  host.append(label);
  let named = -1;

  /** Call after rendering, when the tiles' matrices are up to date. */
  const moveLabel = (g: Goal) => {
    const dragging = held !== null && held.far >= DRAG;
    const shown = near >= 0 && !dragging && g.end > 0.99;
    label.style.opacity = shown ? "1" : "0";
    if (shown && near !== named) {
      named = near;
      label.textContent = TILE_NAMES[named];
    }
    // While it fades out, it stays with its tile.
    if (named < 0 || g.end <= 0) return;

    const { group } = cards[named];
    let left = Infinity;
    let right = -Infinity;
    let top = Infinity;
    let bottom = -Infinity;
    for (const x of [-TILE / 2, TILE / 2]) {
      for (const z of [-TILE / 2, TILE / 2]) {
        vecA.set(x, 0, z).applyMatrix4(group.matrixWorld).project(camera);
        const px = ((vecA.x + 1) / 2) * vw;
        const py = ((1 - vecA.y) / 2) * vh;
        left = Math.min(left, px);
        right = Math.max(right, px);
        top = Math.min(top, py);
        bottom = Math.max(bottom, py);
      }
    }
    const { offsetWidth: w, offsetHeight: h } = label;
    const behind = group.position.z < 0;
    const x = (left + right) / 2 - w / 2;
    const y = behind ? top - NAME_GAP - h : bottom + NAME_GAP;
    const minY = bar.getBoundingClientRect().bottom + SCREEN_GAP;
    const inX = Math.max(SCREEN_GAP, Math.min(vw - w - SCREEN_GAP, x));
    const inY = Math.max(minY, Math.min(window.innerHeight - h - SCREEN_GAP, y));
    label.style.transform = `translate(${inX}px,${inY}px)`;
  };

  const moveSignals = (dt: number, still: boolean) => {
    runners.forEach((runner, i) => {
      if (!still) runner.progress += dt * runner.speed * (1 + kick * 4);
      if (runner.progress > 1) {
        runner.progress = 0;
        runner.trace = Math.floor(random() * traces.length);
      }
      const trace = traces[runner.trace];
      const f = runner.progress * 3;
      const j = Math.min(2, Math.floor(f));
      signalAt[i * 3] = mix(trace[j][0], trace[j + 1][0], f - j);
      signalAt[i * 3 + 1] = 0;
      signalAt[i * 3 + 2] = -mix(trace[j][1], trace[j + 1][1], f - j);
    });
    signalGeometry.attributes.position.needsUpdate = true;
  };

  let request = 0;
  const frame = (now: number) => {
    request = requestAnimationFrame(frame);
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    const g = goal();

    // Nothing to show between the projects and the GitHub board, or after it: stop drawing.
    if (g.gone && Math.abs(cur.y) > uh * 0.7) {
      if (!canvas.hidden) {
        renderer.clear();
        canvas.hidden = true;
      }
      return;
    }
    canvas.hidden = false;
    hint.style.opacity = String(clamp(1 - window.scrollY / (vh * 0.12)));

    const still = calm.matches;
    const k = first || still ? 1 : 1 - Math.exp(-dt * mix(1.7, 7, ease(clock / 2.4 + window.scrollY / vh)));
    if (g.end > 0 && cur.y > uh * 0.9) {
      cur.y = -uh;
      cur.turn = g.turn;
    }
    if (!g.slot) {
      for (const n of ["x", "s", "tilt", "turn", "open"] as const) cur[n] = mix(cur[n], g[n], k);
      cur.y = mix(cur.y, g.y, first && !still ? 0 : k);
      cur.z = 0;
    }
    first = false;
    if (!still) {
      clock += dt;
      idle = Math.sin(clock * 0.45) * 0.6 * (1 - cur.open) * (1 - g.dock);
    }

    spin.x += spin.vx * dt;
    spin.y += spin.vy * dt;
    if (!held) {
      const drag = Math.exp(-dt * 2.4);
      spin.vx *= drag;
      spin.vy *= drag;
      spin.x *= Math.exp(-dt * 1.6);
      if (cur.open > 0.5 || g.dock) spin.y *= Math.exp(-dt * 1.2);
    }
    kick *= Math.exp(-dt * 3);

    year.visible = g.board;
    if (g.board) moveBoard(g, dt, k, still);

    const bob = still ? 0 : Math.sin(clock * 1.1) * 0.07 * (1 - g.dock);
    world.position.set(cur.x, cur.y + bob, cur.z);
    world.scale.setScalar(cur.s);
    pose.quaternion
      .setFromEuler(euler.set(cur.tilt + spin.x + mouse.y * 0.1, 0, 0))
      .multiply(quatB.setFromEuler(euler.set(0, cur.turn + idle + spin.y + mouse.x * 0.16, 0)));
    const open = moveLayers(dt, still);
    moveCards(g, dt, still);
    moveSignals(dt, still);
    signals.visible = open > 0.05;

    if (activeLayer === ORDER_BOOK_LAYER && !still && now - lastTick > 420) {
      lastTick = now;
      tick();
    }
    renderer.toneMappingExposure = isDark() ? 0.95 : 1.12;
    renderer.render(scene, camera);
    moveLabel(g);
  };

  /* ---------- Grab, flick and tap ----------
     Links and text keep working because only a hit on the chip counts. */

  const ray = new T.Raycaster();
  const pointer = new T.Vector2();
  const aim = (e: PointerEvent) => {
    pointer.set((e.clientX / vw) * 2 - 1, 1 - (e.clientY / vh) * 2);
    ray.setFromCamera(pointer, camera);
  };
  // The raycaster also finds hidden objects, so skip those.
  const isShown = (object: T.Object3D | null): boolean => !object || (object.visible && isShown(object.parent));
  const hitWorld = () => ray.intersectObject(world, true).find((h) => isShown(h.object));

  const hits = (e: PointerEvent) => {
    if (canvas.hidden || overControl(e)) return false;
    aim(e);
    return hitWorld() !== undefined || (year.visible && ray.intersectObject(year, true).length > 0);
  };
  /** The contact tile under the pointer. Call after hits(). */
  const cardUnder = () => {
    for (let object = hitWorld()?.object ?? null; object; object = object.parent) {
      const i = cards.findIndex((card) => card.group === object);
      if (i >= 0) return i;
    }
    return -1;
  };

  const hideTip = () => {
    hovered = -1;
    tip.style.visibility = "hidden";
  };
  const showTip = (e: PointerEvent) => {
    hideTip();
    if (!year.visible || canvas.hidden || held || overControl(e)) return;
    aim(e);
    hovered = ray.intersectObject(cells)[0]?.instanceId ?? -1;
    if (hovered < 0) return;
    const count = git.counts?.[hovered];
    const what = count === undefined ? WORDS[Number(git.levels[hovered])] : count ? plural(count) : WORDS[0];
    tip.textContent = `${what}, ${longDate(dayAt(git.start, hovered))}`;
    const x = Math.max(8, Math.min(vw - tip.offsetWidth - 8, e.clientX - tip.offsetWidth / 2));
    tip.style.transform = `translate(${x}px,${Math.max(8, e.clientY - 52)}px)`;
    tip.style.visibility = "visible";
  };

  window.addEventListener("scroll", hideTip, { passive: true, signal });

  window.addEventListener(
    "pointermove",
    (e) => {
      const isMouse = e.pointerType === "mouse";
      if (isMouse) {
        mouse.x = (e.clientX / vw) * 2 - 1;
        mouse.y = (e.clientY / vh) * 2 - 1;
        if (!held) {
          const on = hits(e);
          const card = on ? cardUnder() : -1;
          root.style.cursor = card >= 0 ? "pointer" : on ? "grab" : "";
          const overRows = e.target instanceof Element && e.target.closest(".ways") !== null;
          if (!overRows && card !== near) pick(card, true);
          showTip(e);
        }
      }
      if (!held || e.pointerId !== held.id) return;
      const dx = e.clientX - held.x;
      const dy = e.clientY - held.y;
      const dt = Math.max(8, e.timeStamp - held.t) / 1000;
      held.x = e.clientX;
      held.y = e.clientY;
      held.t = e.timeStamp;
      held.far += Math.abs(dx) + Math.abs(dy);
      spin.y += dx * 0.008;
      spin.vy = (dx * 0.008) / dt;
      if (isMouse) {
        spin.x += dy * 0.006;
        spin.vx = (dy * 0.006) / dt;
      }
    },
    { signal },
  );

  window.addEventListener(
    "pointerdown",
    (e) => {
      if (e.button || !hits(e)) return;
      hideTip();
      held = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, far: 0 };
      spin.vx = spin.vy = 0;
      root.style.cursor = "grabbing";
      if (e.pointerType === "mouse") e.preventDefault();
    },
    { signal },
  );

  const tap = (e: PointerEvent) => {
    const card = hits(e) ? cardUnder() : -1;
    if (card >= 0) {
      links[near >= 0 && hold ? near : card].click();
    } else if (year.visible) {
      held = null; // showTip stays quiet while something is held
      showTip(e);
      if (hovered < 0) kick = 1;
    } else if (activeLayer === ORDER_BOOK_LAYER) {
      trade();
    } else {
      spin.vy += 9;
      kick = 1;
    }
  };
  const release = (e: PointerEvent) => {
    if (!held || e.pointerId !== held.id) return;
    if (e.type === "pointerup" && held.far < DRAG) {
      tap(e);
    } else {
      spin.vy = Math.max(-14, Math.min(14, spin.vy));
      spin.vx = Math.max(-6, Math.min(6, spin.vx));
    }
    held = null;
    root.style.cursor = "";
  };
  window.addEventListener("pointerup", release, { signal });
  window.addEventListener("pointercancel", release, { signal });
  document.addEventListener("dragstart", (e) => held && e.preventDefault(), { signal });

  /* ---------- Start and stop ---------- */

  canvas.addEventListener(
    "webglcontextlost",
    () => {
      cancelAnimationFrame(request);
      hideTip();
      label.style.opacity = "0";
      root.classList.add("nogl");
    },
    { signal },
  );
  request = requestAnimationFrame(frame);

  return () => {
    cancelAnimationFrame(request);
    controller.abort();
    themeObserver.disconnect();
    unsubscribe();

    disposeTree(scene);
    environment.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
    label.remove();

    // Leave the page as it was found.
    pick(-1);
    hideTip();
    tip.textContent = "";
    hint.style.opacity = "";
    say.textContent = sayAtStart;
    root.style.cursor = "";
  };
}
