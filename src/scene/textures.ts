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
 * Generates opulent, high-craft architectural PBR CanvasTextures in memory:
 * veined royal marble with 24k gold compass filigree, glowing stained-glass windows,
 * carved gilded archive panels, royal gold-bordered velvet trim, celestial brass,
 * and sparkling lagoon ripples — 100% static/offline for GitHub Pages.
 */
export function getProceduralTextures(): ProceduralTextures {
  if (cached) return cached;

  // 1. Polished Veined Royal Marble with 24k Gold Compass Filigree
  const [deckC, dCtx] = makeCanvas(512, 512);
  const bgGrad = dCtx.createRadialGradient(256, 256, 40, 256, 256, 320);
  bgGrad.addColorStop(0, '#272342');
  bgGrad.addColorStop(0.55, '#1B1830');
  bgGrad.addColorStop(1, '#121022');
  dCtx.fillStyle = bgGrad;
  dCtx.fillRect(0, 0, 512, 512);

  // Delicate marble veins
  for (let v = 0; v < 26; v++) {
    dCtx.strokeStyle =
      v % 3 === 0 ? 'rgba(253, 230, 138, 0.12)' : 'rgba(226, 232, 240, 0.08)';
    dCtx.lineWidth = v % 3 === 0 ? 1.5 : 2.2;
    dCtx.beginPath();
    let x = (v * 47) % 512;
    let y = 0;
    dCtx.moveTo(x, y);
    for (let step = 0; step < 8; step++) {
      x += Math.sin(v * 1.7 + step * 1.1) * 34;
      y += 64;
      dCtx.lineTo(x, y);
    }
    dCtx.stroke();
  }

  // Ornate inlaid 24k gold compass rose & diamond tile filigree
  dCtx.strokeStyle = 'rgba(245, 197, 86, 0.55)';
  dCtx.lineWidth = 3;
  dCtx.beginPath();
  dCtx.arc(256, 256, 200, 0, Math.PI * 2);
  dCtx.stroke();
  dCtx.beginPath();
  dCtx.arc(256, 256, 148, 0, Math.PI * 2);
  dCtx.stroke();

  dCtx.strokeStyle = 'rgba(245, 197, 86, 0.35)';
  dCtx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4;
    dCtx.beginPath();
    dCtx.moveTo(256 + Math.cos(ang) * 48, 256 + Math.sin(ang) * 48);
    dCtx.lineTo(256 + Math.cos(ang) * 200, 256 + Math.sin(ang) * 200);
    dCtx.stroke();
  }
  const deckMetal = configureTex(deckC, 1, 1, true);

  // 2. Carved Marble & Gold Filigree Bump Map
  const [bumpC, bCtx] = makeCanvas(256, 256);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 256, 256);
  bCtx.strokeStyle = '#D8D8D8';
  bCtx.lineWidth = 3;
  bCtx.beginPath();
  bCtx.arc(128, 128, 100, 0, Math.PI * 2);
  bCtx.stroke();
  bCtx.beginPath();
  bCtx.arc(128, 128, 74, 0, Math.PI * 2);
  bCtx.stroke();
  const deckBump = configureTex(bumpC, 1, 1, false);

  // 3. Warm Illuminated Stained-Glass Cathedral / Palace Arched Windows
  const [skyC, sCtx] = makeCanvas(256, 512);
  sCtx.fillStyle = '#2B2540';
  sCtx.fillRect(0, 0, 256, 512);
  // Subtle ivory stonework courses
  sCtx.fillStyle = 'rgba(255, 248, 235, 0.08)';
  for (let y = 0; y < 512; y += 32) {
    sCtx.fillRect(0, y, 256, 2);
  }
  const palette = ['#FDE68A', '#7DD3FC', '#DDD6FE', '#FCD34D', '#6EE7B7'];
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 4; col++) {
      const wx = col * 64 + 12;
      const wy = row * 64 + 12;
      const color = palette[(row + col) % palette.length];
      // Golden arched window frame
      sCtx.fillStyle = '#D4A13E';
      sCtx.beginPath();
      sCtx.arc(wx + 20, wy + 18, 20, Math.PI, 0);
      sCtx.lineTo(wx + 40, wy + 52);
      sCtx.lineTo(wx, wy + 52);
      sCtx.closePath();
      sCtx.fill();
      // Glowing stained glass interior
      sCtx.fillStyle = color;
      sCtx.beginPath();
      sCtx.arc(wx + 20, wy + 19, 16, Math.PI, 0);
      sCtx.lineTo(wx + 36, wy + 48);
      sCtx.lineTo(wx + 4, wy + 48);
      sCtx.closePath();
      sCtx.fill();
      // Delicate window mullion cross
      sCtx.strokeStyle = '#3B2F4A';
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

  // 4. Ornate Gilded Royal Archive & Crystal-Inlaid Cabinet Paneling
  const [srvC, rCtx] = makeCanvas(256, 256);
  rCtx.fillStyle = '#1E1A33';
  rCtx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 4; row++) {
    const y = row * 64;
    // Gold framed coffered panel
    rCtx.strokeStyle = '#EAB308';
    rCtx.lineWidth = 3;
    rCtx.strokeRect(10, y + 8, 236, 48);
    // Warm inset tapestry
    rCtx.fillStyle = '#2E2650';
    rCtx.fillRect(16, y + 14, 224, 36);
    // Glowing jewel inlays
    const jewels = ['#38BDF8', '#FDE047', '#C084FC', '#34D399'];
    for (let j = 0; j < 4; j++) {
      rCtx.fillStyle = jewels[(row + j) % jewels.length];
      rCtx.beginPath();
      rCtx.arc(46 + j * 54, y + 32, 6, 0, Math.PI * 2);
      rCtx.fill();
    }
  }
  const serverRack = configureTex(srvC, 1, 1, true);

  // 5. Royal Velvet & Gold Chevron Trim (Replaces Industrial Hazard Stripes!)
  const [hazC, hCtx] = makeCanvas(256, 256);
  hCtx.fillStyle = '#3B1D5A';
  hCtx.fillRect(0, 0, 256, 256);
  hCtx.strokeStyle = '#F5C556';
  hCtx.lineWidth = 6;
  for (let i = -256; i < 512; i += 44) {
    hCtx.beginPath();
    hCtx.moveTo(i, 0);
    hCtx.lineTo(i + 128, 128);
    hCtx.lineTo(i, 256);
    hCtx.stroke();
  }
  // Top and bottom gold leaf borders
  hCtx.fillStyle = '#F5C556';
  hCtx.fillRect(0, 0, 256, 14);
  hCtx.fillRect(0, 242, 256, 14);
  const hazardStripes = configureTex(hazC, 2, 1, true);

  // 6. Luminous 24k Engraved Celestial Gold Leaf
  const [brC, brCtx] = makeCanvas(256, 256);
  const grad = brCtx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, '#D49A2A');
  grad.addColorStop(0.45, '#FDE08D');
  grad.addColorStop(1, '#B87A14');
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
  // Starburst engravings
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    brCtx.beginPath();
    brCtx.moveTo(128 + Math.cos(a) * 66, 128 + Math.sin(a) * 66);
    brCtx.lineTo(128 + Math.cos(a) * 102, 128 + Math.sin(a) * 102);
    brCtx.stroke();
  }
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
