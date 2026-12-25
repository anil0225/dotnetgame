import * as THREE from 'three';

export interface ProceduralTextures {
  deckMetal: THREE.CanvasTexture;
  deckBump: THREE.CanvasTexture;
  skyscraperGlass: THREE.CanvasTexture;
  serverRack: THREE.CanvasTexture;
  hazardStripes: THREE.CanvasTexture;
  brushedBrass: THREE.CanvasTexture;
  oceanBump: THREE.CanvasTexture;
}

let cached: ProceduralTextures | null = null;

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function configureTex(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  isColor = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates high-contrast Luminous Twilight Observatory PBR CanvasTextures:
 * warm sunlit alabaster marble with inlaid 24k gold compass filigree, illuminated
 * stained-glass windows, sapphire-gilded console panels, celestial brass, and ocean ripples.
 * 100% static/offline for GitHub Pages.
 */
export function getProceduralTextures(): ProceduralTextures {
  if (cached) return cached;

  // 1. Sunlit Alabaster / Ivory Marble with Delicate Gold Veins & Compass Filigree
  const [deckC, dCtx] = makeCanvas(512, 512);
  const bgGrad = dCtx.createRadialGradient(256, 256, 30, 256, 256, 310);
  bgGrad.addColorStop(0, '#FBF8F1');
  bgGrad.addColorStop(0.58, '#EFE9DC');
  bgGrad.addColorStop(1, '#DDD4C3');
  dCtx.fillStyle = bgGrad;
  dCtx.fillRect(0, 0, 512, 512);

  // Subtle warm stone veining
  for (let v = 0; v < 28; v++) {
    dCtx.strokeStyle =
      v % 3 === 0 ? 'rgba(212, 161, 62, 0.16)' : 'rgba(120, 113, 108, 0.09)';
    dCtx.lineWidth = v % 3 === 0 ? 1.4 : 2.0;
    dCtx.beginPath();
    let x = (v * 43) % 512;
    let y = 0;
    dCtx.moveTo(x, y);
    for (let step = 0; step < 8; step++) {
      x += Math.sin(v * 1.6 + step * 1.15) * 32;
      y += 64;
      dCtx.lineTo(x, y);
    }
    dCtx.stroke();
  }

  // Crisp inlaid champagne-gold astrolabe rings & radial spokes
  dCtx.strokeStyle = 'rgba(196, 145, 42, 0.42)';
  dCtx.lineWidth = 3;
  dCtx.beginPath();
  dCtx.arc(256, 256, 206, 0, Math.PI * 2);
  dCtx.stroke();

  dCtx.strokeStyle = 'rgba(196, 145, 42, 0.28)';
  dCtx.lineWidth = 2;
  dCtx.beginPath();
  dCtx.arc(256, 256, 142, 0, Math.PI * 2);
  dCtx.stroke();

  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4;
    dCtx.beginPath();
    dCtx.moveTo(256 + Math.cos(ang) * 56, 256 + Math.sin(ang) * 56);
    dCtx.lineTo(256 + Math.cos(ang) * 206, 256 + Math.sin(ang) * 206);
    dCtx.stroke();
  }
  const deckMetal = configureTex(deckC, 1, 1, true);

  // 2. Marble & Gold Inlay Bump Map
  const [bumpC, bCtx] = makeCanvas(256, 256);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 256, 256);
  bCtx.strokeStyle = '#C8C8C8';
  bCtx.lineWidth = 2.5;
  bCtx.beginPath();
  bCtx.arc(128, 128, 103, 0, Math.PI * 2);
  bCtx.stroke();
  bCtx.beginPath();
  bCtx.arc(128, 128, 71, 0, Math.PI * 2);
  bCtx.stroke();
  const deckBump = configureTex(bumpC, 1, 1, false);

  // 3. Illuminated Warm Sandstone & Stained-Glass Arched Windows
  const [skyC, sCtx] = makeCanvas(256, 512);
  sCtx.fillStyle = '#332C54';
  sCtx.fillRect(0, 0, 256, 512);
  sCtx.fillStyle = 'rgba(255, 248, 235, 0.1)';
  for (let y = 0; y < 512; y += 32) {
    sCtx.fillRect(0, y, 256, 2);
  }
  const palette = ['#FEF08A', '#7DD3FC', '#E9D5FF', '#FDE68A', '#6EE7B7'];
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 4; col++) {
      const wx = col * 64 + 12;
      const wy = row * 64 + 12;
      const color = palette[(row + col) % palette.length];
      sCtx.fillStyle = '#EAB308';
      sCtx.beginPath();
      sCtx.arc(wx + 20, wy + 18, 20, Math.PI, 0);
      sCtx.lineTo(wx + 40, wy + 52);
      sCtx.lineTo(wx, wy + 52);
      sCtx.closePath();
      sCtx.fill();

      sCtx.fillStyle = color;
      sCtx.beginPath();
      sCtx.arc(wx + 20, wy + 19, 16, Math.PI, 0);
      sCtx.lineTo(wx + 36, wy + 48);
      sCtx.lineTo(wx + 4, wy + 48);
      sCtx.closePath();
      sCtx.fill();

      sCtx.strokeStyle = '#3B2F5A';
      sCtx.lineWidth = 2;
      sCtx.beginPath();
      sCtx.moveTo(wx + 20, wy + 3);
      sCtx.lineTo(wx + 20, wy + 48);
      sCtx.moveTo(wx + 4, wy + 26);
      sCtx.lineTo(wx + 36, wy + 26);
      sCtx.stroke();
    }
  }
  const skyscraperGlass = configureTex(skyC, 1, 1, true);

  // 4. Coffered Sapphire & Gold Archive Paneling
  const [srvC, rCtx] = makeCanvas(256, 256);
  rCtx.fillStyle = '#2B2450';
  rCtx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 4; row++) {
    const y = row * 64;
    rCtx.strokeStyle = '#F5C556';
    rCtx.lineWidth = 3;
    rCtx.strokeRect(10, y + 8, 236, 48);
    rCtx.fillStyle = '#3B326B';
    rCtx.fillRect(16, y + 14, 224, 36);
    const jewels = ['#38BDF8', '#FEF08A', '#C084FC', '#34D399'];
    for (let j = 0; j < 4; j++) {
      rCtx.fillStyle = jewels[(row + j) % jewels.length];
      rCtx.beginPath();
      rCtx.arc(46 + j * 54, y + 32, 6, 0, Math.PI * 2);
      rCtx.fill();
    }
  }
  const serverRack = configureTex(srvC, 1, 1, true);

  // 5. Royal Indigo & Champagne Gold Architectural Trim
  const [hazC, hCtx] = makeCanvas(256, 256);
  hCtx.fillStyle = '#37306B';
  hCtx.fillRect(0, 0, 256, 256);
  hCtx.strokeStyle = '#F5C556';
  hCtx.lineWidth = 5;
  for (let i = -256; i < 512; i += 48) {
    hCtx.beginPath();
    hCtx.moveTo(i, 0);
    hCtx.lineTo(i + 128, 128);
    hCtx.lineTo(i, 256);
    hCtx.stroke();
  }
  hCtx.fillStyle = '#F5C556';
  hCtx.fillRect(0, 0, 256, 12);
  hCtx.fillRect(0, 244, 256, 12);
  const hazardStripes = configureTex(hazC, 2, 1, true);

  // 6. Luminous Brushed 24k Champagne Gold
  const [brC, brCtx] = makeCanvas(256, 256);
  const grad = brCtx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, '#E0A83A');
  grad.addColorStop(0.5, '#FDE68A');
  grad.addColorStop(1, '#C58B22');
  brCtx.fillStyle = grad;
  brCtx.fillRect(0, 0, 256, 256);
  brCtx.strokeStyle = 'rgba(255, 251, 235, 0.45)';
  brCtx.lineWidth = 2.5;
  brCtx.beginPath();
  brCtx.arc(128, 128, 102, 0, Math.PI * 2);
  brCtx.stroke();
  brCtx.beginPath();
  brCtx.arc(128, 128, 66, 0, Math.PI * 2);
  brCtx.stroke();
  const brushedBrass = configureTex(brC, 1, 1, true);

  // 7. Sparkling Crystal Lagoon Wave Bump Map
  const [ocC, oCtx] = makeCanvas(256, 256);
  oCtx.fillStyle = '#808080';
  oCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 24; i++) {
    const y = (i / 24) * 256;
    oCtx.strokeStyle = i % 2 === 0 ? '#C8C8C8' : '#484848';
    oCtx.lineWidth = 5;
    oCtx.beginPath();
    for (let x = 0; x <= 256; x += 16) {
      const wy = y + Math.sin((x / 256) * Math.PI * 4 + i) * 7;
      if (x === 0) oCtx.moveTo(x, wy);
      else oCtx.lineTo(x, wy);
    }
    oCtx.stroke();
  }
  const oceanBump = configureTex(ocC, 2, 2, false);

  cached = {
    deckMetal,
    deckBump,
    skyscraperGlass,
    serverRack,
    hazardStripes,
    brushedBrass,
    oceanBump,
  };
  return cached;
}
