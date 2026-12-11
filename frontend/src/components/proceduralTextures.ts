import * as THREE from "three";

function createCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  return [canvas, ctx];
}

export interface FacadeTextures {
  map: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

/**
 * Generates realistic curtain-wall facade textures with vertical mullions,
 * spandrel bands, and varied lit interior room bays.
 */
export function createFacadeTextures(seed = 1): FacadeTextures {
  const w = 512;
  const h = 128;
  const [colorCanvas, cCtx] = createCanvas(w, h);
  const [emissiveCanvas, eCtx] = createCanvas(w, h);
  const [roughCanvas, rCtx] = createCanvas(w, h);

  // Base glass & dark unlit interior
  cCtx.fillStyle = "#1b2733";
  cCtx.fillRect(0, 0, w, h);

  eCtx.fillStyle = "#000000";
  eCtx.fillRect(0, 0, w, h);

  // Smooth glass default roughness (dark = glossy)
  rCtx.fillStyle = "#1a1a1a";
  rCtx.fillRect(0, 0, w, h);

  const bays = 8;
  const bayW = w / bays;

  // Deterministic pseudo-random helper
  const rand = (i: number) => {
    const x = Math.sin(seed * 91.7 + i * 17.3) * 43758.5453;
    return x - Math.floor(x);
  };

  for (let i = 0; i < bays; i++) {
    const x = i * bayW;
    const r = rand(i);
    const isLit = r > 0.34;
    const warmth = r > 0.72 ? "#ffd99a" : r > 0.5 ? "#ffbe73" : "#d9a96c";

    // Subtle interior depth gradient in color map
    const grad = cCtx.createLinearGradient(x, 0, x, h);
    if (isLit) {
      grad.addColorStop(0, "#3d4c59");
      grad.addColorStop(0.25, "#5c5346");
      grad.addColorStop(0.75, "#423e3a");
      grad.addColorStop(1, "#202b36");
    } else {
      grad.addColorStop(0, "#243545");
      grad.addColorStop(0.5, "#17232e");
      grad.addColorStop(1, "#111a22");
    }
    cCtx.fillStyle = grad;
    cCtx.fillRect(x + 3, 6, bayW - 6, h - 12);

    // Emissive interior lighting with soffit & drapery variation
    if (isLit) {
      const eGrad = eCtx.createLinearGradient(x, 10, x, h - 10);
      eGrad.addColorStop(0, warmth);
      eGrad.addColorStop(0.45, warmth);
      eGrad.addColorStop(1, "#5c4020");
      eCtx.globalAlpha = 0.45 + rand(i + 19) * 0.5;
      eCtx.fillStyle = eGrad;
      eCtx.fillRect(x + 5, 10, bayW - 10, h - 20);

      // Subtle vertical curtain / furniture silhouette
      if (rand(i + 41) > 0.45) {
        eCtx.globalAlpha = 0.55;
        eCtx.fillStyle = "#1a140c";
        eCtx.fillRect(x + 5, 10, (bayW - 10) * 0.28, h - 20);
      }
      eCtx.globalAlpha = 1;
    }

    // Vertical bronze/aluminum mullion
    cCtx.fillStyle = "#5c4d36";
    cCtx.fillRect(x, 0, 4, h);
    eCtx.fillStyle = "#000000";
    eCtx.fillRect(x, 0, 4, h);
    rCtx.fillStyle = "#666666";
    rCtx.fillRect(x, 0, 4, h);
  }

  // Top & bottom architectural spandrel bands
  cCtx.fillStyle = "#2b2a29";
  cCtx.fillRect(0, 0, w, 7);
  cCtx.fillRect(0, h - 7, w, 7);
  eCtx.fillStyle = "#000000";
  eCtx.fillRect(0, 0, w, 7);
  eCtx.fillRect(0, h - 7, w, 7);
  rCtx.fillStyle = "#888888";
  rCtx.fillRect(0, 0, w, 7);
  rCtx.fillRect(0, h - 7, w, 7);

  const map = new THREE.CanvasTexture(colorCanvas);
  const emissiveMap = new THREE.CanvasTexture(emissiveCanvas);
  const roughnessMap = new THREE.CanvasTexture(roughCanvas);

  [map, emissiveMap, roughnessMap].forEach((tex) => {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.anisotropy = 4;
  });
  map.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.colorSpace = THREE.SRGBColorSpace;

  return { map, emissiveMap, roughnessMap };
}

/**
 * Generates travertine / limestone ashlar stone texture + bump map.
 */
export function createStoneTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const [cCanvas, cCtx] = createCanvas(size, size);
  const [bCanvas, bCtx] = createCanvas(size, size);

  cCtx.fillStyle = "#cfc6b6";
  cCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = "#909090";
  bCtx.fillRect(0, 0, size, size);

  // Subtle mineral grain & travertine veining
  for (let i = 0; i < 650; i++) {
    const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const y = (Math.sin(i * 78.233) * 43758.5453) % 1;
    const px = Math.abs(x) * size;
    const py = Math.abs(y) * size;
    const len = 18 + (i % 45);
    cCtx.fillStyle = i % 2 === 0 ? "rgba(165, 154, 136, 0.22)" : "rgba(235, 228, 214, 0.2)";
    cCtx.fillRect(px, py, len, 2);

    bCtx.fillStyle = i % 2 === 0 ? "rgba(120, 120, 120, 0.2)" : "rgba(170, 170, 170, 0.2)";
    bCtx.fillRect(px, py, len, 2);
  }

  // Ashlar paver joints
  const rows = 8;
  const cols = 4;
  const rowH = size / rows;
  const colW = size / cols;

  cCtx.strokeStyle = "rgba(90, 82, 70, 0.32)";
  cCtx.lineWidth = 2;
  bCtx.strokeStyle = "#303030";
  bCtx.lineWidth = 2;

  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    cCtx.beginPath();
    cCtx.moveTo(0, y);
    cCtx.lineTo(size, y);
    cCtx.stroke();

    bCtx.beginPath();
    bCtx.moveTo(0, y);
    bCtx.lineTo(size, y);
    bCtx.stroke();

    const offset = (r % 2) * (colW / 2);
    for (let c = 0; c <= cols; c++) {
      const x = (c * colW + offset) % size;
      cCtx.beginPath();
      cCtx.moveTo(x, y);
      cCtx.lineTo(x, y + rowH);
      cCtx.stroke();

      bCtx.beginPath();
      bCtx.moveTo(x, y);
      bCtx.lineTo(x, y + rowH);
      bCtx.stroke();
    }
  }

  const map = new THREE.CanvasTexture(cCanvas);
  const bumpMap = new THREE.CanvasTexture(bCanvas);
  [map, bumpMap].forEach((t) => {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(4, 4);
    t.anisotropy = 4;
  });
  map.colorSpace = THREE.SRGBColorSpace;

  return { map, bumpMap };
}

/**
 * Generates a tileable water wave normal map for realistic harbor & pool reflections.
 */
export function createWaterNormalTexture(): THREE.CanvasTexture {
  const size = 256;
  const [canvas, ctx] = createCanvas(size, size);
  const img = ctx.createImageData(size, size);
  const data = img.data;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x / size) * Math.PI * 2;
      const v = (y / size) * Math.PI * 2;

      const dx =
        Math.cos(u * 3 + v * 2) * 0.45 +
        Math.cos(u * 7 - v * 5) * 0.25 +
        Math.sin(u * 11 + v * 9) * 0.12;
      const dy =
        Math.sin(v * 4 - u * 2) * 0.45 +
        Math.sin(v * 6 + u * 5) * 0.25 +
        Math.cos(v * 10 - u * 8) * 0.12;

      const nx = Math.max(0, Math.min(255, Math.floor((dx * 0.35 + 0.5) * 255)));
      const ny = Math.max(0, Math.min(255, Math.floor((dy * 0.35 + 0.5) * 255)));
      const idx = (y * size + x) * 4;
      data[idx] = nx;
      data[idx + 1] = ny;
      data[idx + 2] = 245;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 14);
  return tex;
}

/**
 * Generates a subtle high-rise window grid for distant context skyline buildings.
 */
export function createSkylineWindowTexture(): THREE.CanvasTexture {
  const w = 128;
  const h = 256;
  const [canvas, ctx] = createCanvas(w, h);

  ctx.fillStyle = "#080b12";
  ctx.fillRect(0, 0, w, h);

  const cols = 10;
  const rows = 28;
  const cw = w / cols;
  const rh = h / rows;

  for (let r = 1; r < rows - 1; r++) {
    for (let c = 1; c < cols - 1; c++) {
      const seed = Math.sin(r * 31.7 + c * 17.3) * 43758.5453;
      const val = seed - Math.floor(seed);
      if (val > 0.62) {
        ctx.fillStyle = val > 0.85 ? "#ffd791" : "#9db8d4";
        ctx.globalAlpha = 0.35 + (val - 0.62) * 1.4;
        ctx.fillRect(c * cw + 2, r * rh + 2, cw - 4, rh - 4);
      }
    }
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
