import * as THREE from 'three';

export type BookingMaterialStep = 'select' | 'schedule' | 'relax';

export interface SelectStepMaterials {
  linenCover: THREE.MeshStandardMaterial;
  satinGold: THREE.MeshStandardMaterial;
  catalogLeftPage: THREE.MeshStandardMaterial;
  catalogRightPage: THREE.MeshStandardMaterial;
  terracottaDeepMatte: THREE.MeshStandardMaterial;
  terracottaMatte: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export interface ScheduleStepMaterials {
  bisquePorcelain: THREE.MeshStandardMaterial;
  satinGold: THREE.MeshStandardMaterial;
  clockDialFace: THREE.MeshStandardMaterial;
  travertineDark: THREE.MeshStandardMaterial;
  terracottaDeepMatte: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export interface RelaxStepMaterials {
  terracottaMatte: THREE.MeshStandardMaterial;
  satinGold: THREE.MeshStandardMaterial;
  soyWaxMatte: THREE.MeshStandardMaterial;
  espressoWood: THREE.MeshStandardMaterial;
  flameGlow: THREE.MeshStandardMaterial;
  aromaRibbon: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export type StepMaterialsMap = {
  select: SelectStepMaterials;
  schedule: ScheduleStepMaterials;
  relax: RelaxStepMaterials;
};

const cachedCanvasSources = new Map<string, HTMLCanvasElement>();

function getOrCreateCanvas(
  key: string,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
): HTMLCanvasElement {
  const existing = cachedCanvasSources.get(key);

  if (existing) {
    return existing;
  }

  const canvas = document.createElement('canvas');

  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');

  if (ctx) {
    draw(ctx, width, height);
  }

  cachedCanvasSources.set(key, canvas);

  return canvas;
}

function createMineralGrainTexture(
  key: string,
  size: number,
  minValue: number,
  maxValue: number,
  repeat: number,
  anisotropy: number,
): THREE.CanvasTexture {
  const canvas = getOrCreateCanvas(key, size, size, (ctx, w, h) => {
    const img = ctx.createImageData(w, h);
    const span = maxValue - minValue;

    let seed = 42197;

    for (let i = 0; i < img.data.length; i += 4) {
      seed = (seed * 1664525 + 1013904223) >>> 0;

      const n1 = (seed & 0xff) / 255;
      const n2 = ((seed >>> 8) & 0xff) / 255;
      const val = Math.round(minValue + (n1 * 0.65 + n2 * 0.35) * span);

      img.data[i] = val;
      img.data[i + 1] = val;
      img.data[i + 2] = val;
      img.data[i + 3] = 255;
    }

    ctx.putImageData(img, 0, 0);
  });

  const tex = new THREE.CanvasTexture(canvas);

  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.anisotropy = anisotropy;

  return tex;
}

function createLinenWeaveBumpTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = getOrCreateCanvas('linen-bump-128', 128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);

    for (let y = 0; y < h; y += 4) {
      ctx.fillStyle = y % 8 === 0 ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.12)';
      ctx.fillRect(0, y, w, 2);
    }

    for (let x = 0; x < w; x += 4) {
      ctx.fillStyle = x % 8 === 0 ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.11)';
      ctx.fillRect(x, 0, 2, h);
    }
  });

  const tex = new THREE.CanvasTexture(canvas);

  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.anisotropy = anisotropy;

  return tex;
}

function drawMiniLotusMark(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  color: string,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;

  const angles = [-0.52, -0.26, 0, 0.26, 0.52];

  for (const ang of angles) {
    ctx.save();
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(10, -18, 0, -34);
    ctx.quadraticCurveTo(-10, -18, 0, 0);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

function createCatalogLeftTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = getOrCreateCanvas('catalog-left-512', 512, 682, (ctx, w, h) => {
    ctx.save();
    ctx.scale(w / 768, h / 1024);

    ctx.fillStyle = '#FAF5EC';
    ctx.fillRect(0, 0, 768, 1024);

    ctx.strokeStyle = '#C99679';
    ctx.lineWidth = 4;
    ctx.strokeRect(42, 42, 684, 940);

    drawMiniLotusMark(ctx, 384, 150, 1.35, '#8A4E2E');

    ctx.fillStyle = '#263526';
    ctx.textAlign = 'center';
    ctx.font = '600 58px Georgia, serif';
    ctx.fillText('MERAKI', 384, 224);

    ctx.fillStyle = '#7E4829';
    ctx.font = '600 22px system-ui, sans-serif';
    ctx.fillText('CATÁLOGO OFICIAL', 384, 266);

    ctx.strokeStyle = 'rgba(38,53,38,0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(110, 306);
    ctx.lineTo(658, 306);
    ctx.stroke();

    const rows = [
      { title: 'Manos & Uñas', detail: 'Esmaltado gel · Kapping · Soft gel' },
      { title: 'Pies & Spa', detail: 'Pedicure clínico · Hidratación profunda' },
      { title: 'Mirada & Cejas', detail: 'Lifting pestañas · Diseño botánico' },
      { title: 'Masajes', detail: 'Relajante · Descontracturante · Piedras' },
      { title: 'Faciales', detail: 'Limpieza profunda · Velo botánico' },
    ];

    rows.forEach((row, idx) => {
      const y = 398 + idx * 106;

      ctx.fillStyle = '#2B3A2B';
      ctx.textAlign = 'left';
      ctx.font = '600 32px Georgia, serif';
      ctx.fillText(row.title, 108, y);

      ctx.fillStyle = '#6A6E66';
      ctx.font = '500 21px system-ui, sans-serif';
      ctx.fillText(row.detail, 108, y + 32);

      ctx.strokeStyle = 'rgba(138,78,46,0.18)';
      ctx.beginPath();
      ctx.moveTo(108, y + 54);
      ctx.lineTo(660, y + 54);
      ctx.stroke();
    });

    ctx.fillStyle = '#7E4829';
    ctx.textAlign = 'center';
    ctx.font = '600 20px system-ui, sans-serif';
    ctx.fillText('PUEBLO LIBRE · LIMA', 384, 932);
    ctx.restore();
  });

  const tex = new THREE.CanvasTexture(canvas);

  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;

  return tex;
}

function createCatalogRightTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = getOrCreateCanvas('catalog-right-512', 512, 682, (ctx, w, h) => {
    ctx.save();
    ctx.scale(w / 768, h / 1024);

    ctx.fillStyle = '#F6EFE4';
    ctx.fillRect(0, 0, 768, 1024);

    ctx.strokeStyle = '#C99679';
    ctx.lineWidth = 4;
    ctx.strokeRect(42, 42, 684, 940);

    ctx.fillStyle = '#7E4829';
    ctx.textAlign = 'left';
    ctx.font = '700 22px system-ui, sans-serif';
    ctx.fillText('PASO 01 · SELECCIÓN', 102, 126);

    ctx.fillStyle = '#1E2A1E';
    ctx.font = '600 44px Georgia, serif';
    ctx.fillText('Elige tu ritual', 102, 184);

    const blocks = [
      { name: 'Ritual Spa Manos & Pies', meta: '75 min · Gel + Masaje', price: 'S/ 85' },
      { name: 'Masaje Piedras Volcánicas', meta: '60 min · Aromaterapia', price: 'S/ 110' },
      { name: 'Limpieza Facial Botánica', meta: '65 min · Activos puros', price: 'S/ 95' },
    ];

    blocks.forEach((item, idx) => {
      const y = 266 + idx * 176;

      ctx.fillStyle = '#FFFDF9';
      ctx.beginPath();
      ctx.roundRect(96, y, 576, 144, 20);
      ctx.fill();

      ctx.strokeStyle = 'rgba(43,58,43,0.16)';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = '#263526';
      ctx.textAlign = 'left';
      ctx.font = '600 30px Georgia, serif';
      ctx.fillText(item.name, 128, y + 54);

      ctx.fillStyle = '#5D645D';
      ctx.font = '500 21px system-ui, sans-serif';
      ctx.fillText(item.meta, 128, y + 96);

      ctx.fillStyle = '#8A4E2E';
      ctx.textAlign = 'right';
      ctx.font = '700 30px Georgia, serif';
      ctx.fillText(item.price, 640, y + 66);
    });

    ctx.fillStyle = '#2B3A2B';
    ctx.textAlign = 'center';
    ctx.font = '600 21px system-ui, sans-serif';
    ctx.fillText('TARIFAS TRANSPARENTES', 384, 882);
    ctx.restore();
  });

  const tex = new THREE.CanvasTexture(canvas);

  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;

  return tex;
}

function createClockDialTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = getOrCreateCanvas('clock-dial-512', 512, 512, (ctx, w, h) => {
    ctx.save();
    ctx.scale(w / 768, h / 768);

    ctx.fillStyle = '#FAF5EC';
    ctx.fillRect(0, 0, 768, 768);

    ctx.strokeStyle = '#D5A688';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(384, 384, 348, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(196, 128, 92, 0.28)';
    ctx.lineWidth = 34;
    ctx.beginPath();
    ctx.arc(384, 384, 272, Math.PI * 0.5, -Math.PI * 0.16, false);
    ctx.stroke();

    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2 - Math.PI / 2;
      const inner = i % 3 === 0 ? 286 : 304;
      const outer = 324;

      ctx.strokeStyle = i % 3 === 0 ? '#263526' : '#8A4E2E';
      ctx.lineWidth = i % 3 === 0 ? 8 : 4;
      ctx.beginPath();
      ctx.moveTo(384 + Math.cos(ang) * inner, 384 + Math.sin(ang) * inner);
      ctx.lineTo(384 + Math.cos(ang) * outer, 384 + Math.sin(ang) * outer);
      ctx.stroke();
    }

    ctx.fillStyle = '#263526';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '600 44px Georgia, serif';
    ctx.fillText('12', 384, 150);
    ctx.fillText('3', 620, 386);
    ctx.fillText('6', 384, 622);
    ctx.fillText('9', 148, 386);

    ctx.fillStyle = '#7E4829';
    ctx.font = '700 22px system-ui, sans-serif';
    ctx.fillText('MERAKI', 384, 274);

    ctx.fillStyle = '#263526';
    ctx.font = '600 22px system-ui, sans-serif';
    ctx.fillText('06:00 – 20:00', 384, 502);
    ctx.restore();
  });

  const tex = new THREE.CanvasTexture(canvas);

  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;

  return tex;
}

export function createSelectStepMaterials(maxAnisotropy: number): SelectStepMaterials {
  const ceramicGrain = createMineralGrainTexture('grain-128', 128, 175, 245, 3, maxAnisotropy);
  const stoneBump = createMineralGrainTexture('stone-128', 128, 100, 235, 3, maxAnisotropy);
  const linenBump = createLinenWeaveBumpTexture(maxAnisotropy);
  const catalogLeftTex = createCatalogLeftTexture(maxAnisotropy);
  const catalogRightTex = createCatalogRightTexture(maxAnisotropy);

  const linenCover = new THREE.MeshStandardMaterial({
    color: '#465B46',
    roughness: 0.9,
    bumpMap: linenBump,
    bumpScale: 0.014,
    metalness: 0.01,
  });

  const satinGold = new THREE.MeshStandardMaterial({
    color: '#D5A978',
    roughness: 0.36,
    metalness: 0.82,
  });

  const catalogLeftPage = new THREE.MeshStandardMaterial({
    map: catalogLeftTex,
    roughness: 0.86,
    bumpMap: linenBump,
    bumpScale: 0.004,
    metalness: 0.0,
  });

  const catalogRightPage = new THREE.MeshStandardMaterial({
    map: catalogRightTex,
    roughness: 0.86,
    bumpMap: linenBump,
    bumpScale: 0.004,
    metalness: 0.0,
  });

  const terracottaDeepMatte = new THREE.MeshStandardMaterial({
    color: '#A96D4B',
    roughness: 0.82,
    roughnessMap: ceramicGrain,
    bumpMap: stoneBump,
    bumpScale: 0.01,
    metalness: 0.02,
  });

  const terracottaMatte = new THREE.MeshStandardMaterial({
    color: '#D5A688',
    roughness: 0.78,
    roughnessMap: ceramicGrain,
    bumpMap: stoneBump,
    bumpScale: 0.008,
    metalness: 0.02,
  });

  const allMaterials: THREE.Material[] = [
    linenCover,
    satinGold,
    catalogLeftPage,
    catalogRightPage,
    terracottaDeepMatte,
    terracottaMatte,
  ];

  const allTextures: THREE.Texture[] = [
    ceramicGrain,
    stoneBump,
    linenBump,
    catalogLeftTex,
    catalogRightTex,
  ];

  return {
    linenCover,
    satinGold,
    catalogLeftPage,
    catalogRightPage,
    terracottaDeepMatte,
    terracottaMatte,
    dispose: () => {
      for (const mat of allMaterials) mat.dispose();

      for (const tex of allTextures) tex.dispose();
    },
  };
}

export function createScheduleStepMaterials(maxAnisotropy: number): ScheduleStepMaterials {
  const ceramicGrain = createMineralGrainTexture('grain-128', 128, 175, 245, 3, maxAnisotropy);
  const stoneBump = createMineralGrainTexture('stone-128', 128, 100, 235, 3, maxAnisotropy);
  const clockDialTex = createClockDialTexture(maxAnisotropy);

  const bisquePorcelain = new THREE.MeshStandardMaterial({
    color: '#F3ECE0',
    roughness: 0.72,
    roughnessMap: ceramicGrain,
    bumpMap: stoneBump,
    bumpScale: 0.005,
    metalness: 0.02,
  });

  const satinGold = new THREE.MeshStandardMaterial({
    color: '#D5A978',
    roughness: 0.36,
    metalness: 0.82,
  });

  const clockDialFace = new THREE.MeshStandardMaterial({
    map: clockDialTex,
    roughness: 0.78,
    metalness: 0.02,
  });

  const travertineDark = new THREE.MeshStandardMaterial({
    color: '#2A3A2A',
    roughness: 0.88,
    roughnessMap: ceramicGrain,
    bumpMap: stoneBump,
    bumpScale: 0.012,
    metalness: 0.02,
  });

  const terracottaDeepMatte = new THREE.MeshStandardMaterial({
    color: '#A96D4B',
    roughness: 0.82,
    roughnessMap: ceramicGrain,
    bumpMap: stoneBump,
    bumpScale: 0.01,
    metalness: 0.02,
  });

  const allMaterials: THREE.Material[] = [
    bisquePorcelain,
    satinGold,
    clockDialFace,
    travertineDark,
    terracottaDeepMatte,
  ];

  const allTextures: THREE.Texture[] = [ceramicGrain, stoneBump, clockDialTex];

  return {
    bisquePorcelain,
    satinGold,
    clockDialFace,
    travertineDark,
    terracottaDeepMatte,
    dispose: () => {
      for (const mat of allMaterials) mat.dispose();

      for (const tex of allTextures) tex.dispose();
    },
  };
}

export function createRelaxStepMaterials(maxAnisotropy: number): RelaxStepMaterials {
  const ceramicGrain = createMineralGrainTexture('grain-128', 128, 175, 245, 3, maxAnisotropy);
  const stoneBump = createMineralGrainTexture('stone-128', 128, 100, 235, 3, maxAnisotropy);

  const terracottaMatte = new THREE.MeshStandardMaterial({
    color: '#D5A688',
    roughness: 0.78,
    roughnessMap: ceramicGrain,
    bumpMap: stoneBump,
    bumpScale: 0.008,
    metalness: 0.02,
  });

  const satinGold = new THREE.MeshStandardMaterial({
    color: '#D5A978',
    roughness: 0.36,
    metalness: 0.82,
  });

  const soyWaxMatte = new THREE.MeshStandardMaterial({
    color: '#F7EFE2',
    emissive: '#FFB66E',
    emissiveIntensity: 0.14,
    roughness: 0.72,
    metalness: 0.0,
  });

  const espressoWood = new THREE.MeshStandardMaterial({
    color: '#3B2B23',
    roughness: 0.82,
    bumpMap: stoneBump,
    bumpScale: 0.01,
    metalness: 0.02,
  });

  const flameGlow = new THREE.MeshStandardMaterial({
    color: '#FFE6B0',
    emissive: '#FF9838',
    emissiveIntensity: 1.85,
    roughness: 0.35,
  });

  const aromaRibbon = new THREE.MeshStandardMaterial({
    color: '#FFF5E8',
    emissive: '#E4B89B',
    emissiveIntensity: 0.18,
    roughness: 0.68,
    transparent: true,
    opacity: 0.46,
    depthWrite: false,
  });

  const allMaterials: THREE.Material[] = [
    terracottaMatte,
    satinGold,
    soyWaxMatte,
    espressoWood,
    flameGlow,
    aromaRibbon,
  ];

  const allTextures: THREE.Texture[] = [ceramicGrain, stoneBump];

  return {
    terracottaMatte,
    satinGold,
    soyWaxMatte,
    espressoWood,
    flameGlow,
    aromaRibbon,
    dispose: () => {
      for (const mat of allMaterials) mat.dispose();

      for (const tex of allTextures) tex.dispose();
    },
  };
}
