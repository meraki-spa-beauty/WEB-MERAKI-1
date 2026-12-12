import * as THREE from 'three';

export interface MerakiMatteMaterials {
  terracottaMatte: THREE.MeshPhysicalMaterial;
  terracottaDeepMatte: THREE.MeshPhysicalMaterial;
  bisquePorcelain: THREE.MeshPhysicalMaterial;
  sageCeramic: THREE.MeshPhysicalMaterial;
  emeraldArch: THREE.MeshPhysicalMaterial;
  travertineDark: THREE.MeshStandardMaterial;
  travertineLight: THREE.MeshStandardMaterial;
  basaltStone: THREE.MeshPhysicalMaterial;
  linenCover: THREE.MeshStandardMaterial;
  linenCream: THREE.MeshStandardMaterial;
  frostedGlassSage: THREE.MeshPhysicalMaterial;
  soyWaxMatte: THREE.MeshPhysicalMaterial;
  flameGlow: THREE.MeshStandardMaterial;
  aromaRibbon: THREE.MeshPhysicalMaterial;
  eucalyptusMatte: THREE.MeshPhysicalMaterial;
  espressoWood: THREE.MeshStandardMaterial;
  satinGold: THREE.MeshStandardMaterial;
  catalogLeftPage: THREE.MeshStandardMaterial;
  catalogRightPage: THREE.MeshStandardMaterial;
  merakiCrestFace: THREE.MeshStandardMaterial;
  clockDialFace: THREE.MeshStandardMaterial;
  calendarSheetFace: THREE.MeshStandardMaterial;
  yapeBadgeFace: THREE.MeshStandardMaterial;
  botanicalSealFace: THREE.MeshStandardMaterial;
  dispose: () => void;
}

function createMineralGrainTexture(
  size: number,
  minValue: number,
  maxValue: number,
  repeat: number,
  anisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');

  canvas.width = size;
  canvas.height = size;

  const ctx = canvas.getContext('2d');

  if (ctx) {
    const img = ctx.createImageData(size, size);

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
  }

  const tex = new THREE.CanvasTexture(canvas);

  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.anisotropy = anisotropy;

  return tex;
}

function createLinenWeaveBumpTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 256;

  const canvas = document.createElement('canvas');

  canvas.width = size;
  canvas.height = size;

  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y += 4) {
      ctx.fillStyle = y % 8 === 0 ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.12)';
      ctx.fillRect(0, y, size, 2);
    }

    for (let x = 0; x < size; x += 4) {
      ctx.fillStyle = x % 8 === 0 ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.11)';
      ctx.fillRect(x, 0, 2, size);
    }
  }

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
  const canvas = document.createElement('canvas');

  canvas.width = 768;
  canvas.height = 1024;

  const ctx = canvas.getContext('2d');

  if (ctx) {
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
  }

  const tex = new THREE.CanvasTexture(canvas);

  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;

  return tex;
}

function createCatalogRightTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');

  canvas.width = 768;
  canvas.height = 1024;

  const ctx = canvas.getContext('2d');

  if (ctx) {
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
  }

  const tex = new THREE.CanvasTexture(canvas);

  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;

  return tex;
}

function createMerakiCrestTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');

  canvas.width = 768;
  canvas.height = 768;

  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#FAF3E7';
    ctx.fillRect(0, 0, 768, 768);

    ctx.strokeStyle = '#C99679';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(384, 384, 342, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(43,58,43,0.28)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(384, 384, 304, 0, Math.PI * 2);
    ctx.stroke();

    drawMiniLotusMark(ctx, 384, 304, 2.5, '#8A4E2E');

    ctx.fillStyle = '#263526';
    ctx.textAlign = 'center';
    ctx.font = '600 94px Georgia, serif';
    ctx.fillText('MERAKI', 384, 434);

    ctx.fillStyle = '#7E4829';
    ctx.font = '600 28px system-ui, sans-serif';
    ctx.fillText('ESTUDIO & DOMICILIO', 384, 492);

    ctx.fillStyle = '#4E5D4E';
    ctx.font = '600 22px system-ui, sans-serif';
    ctx.fillText('LIMA · BIENESTAR BOTÁNICO', 384, 548);
  }

  const tex = new THREE.CanvasTexture(canvas);

  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;

  return tex;
}

function createClockDialTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');

  canvas.width = 768;
  canvas.height = 768;

  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#FAF5EC';
    ctx.fillRect(0, 0, 768, 768);

    ctx.strokeStyle = '#D5A688';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(384, 384, 348, 0, Math.PI * 2);
    ctx.stroke();

    // Service hours golden-terracotta band (6:00 to 20:00 highlights)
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
  }

  const tex = new THREE.CanvasTexture(canvas);

  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;

  return tex;
}

function createCalendarSheetTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');

  canvas.width = 768;
  canvas.height = 896;

  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#FAF5EC';
    ctx.fillRect(0, 0, 768, 896);

    ctx.fillStyle = '#8A4E2E';
    ctx.fillRect(0, 0, 768, 186);

    ctx.fillStyle = '#FFF2DE';
    ctx.textAlign = 'center';
    ctx.font = '700 34px system-ui, sans-serif';
    ctx.fillText('AGENDA MERAKI', 384, 86);

    ctx.font = '500 24px Georgia, serif';
    ctx.fillText('ESTUDIO & DOMICILIO · LIMA', 384, 136);

    const weekdays = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

    ctx.fillStyle = '#4A574A';
    ctx.font = '700 24px system-ui, sans-serif';

    weekdays.forEach((day, idx) => {
      ctx.fillText(day, 108 + idx * 92, 260);
    });

    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 7; col++) {
        const dayNum = row * 7 + col + 1;

        const cx = 108 + col * 92;

        const cy = 342 + row * 104;

        const isSelected = row === 1 && col === 4;

        if (isSelected) {
          ctx.fillStyle = '#E4B89B';
          ctx.beginPath();
          ctx.arc(cx, cy, 34, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = isSelected ? '#1E2A1E' : '#2E3B2E';
        ctx.font = isSelected ? '700 30px Georgia, serif' : '500 28px Georgia, serif';
        ctx.fillText(String(dayNum), cx, cy + 10);
      }
    }

    ctx.strokeStyle = 'rgba(43,58,43,0.16)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(86, 738);
    ctx.lineTo(682, 738);
    ctx.stroke();

    ctx.fillStyle = '#7E4829';
    ctx.font = '600 26px system-ui, sans-serif';
    ctx.fillText('RESERVA PREVIA · 10:30 AM', 384, 804);
  }

  const tex = new THREE.CanvasTexture(canvas);

  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;

  return tex;
}

function createYapeBadgeTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');

  canvas.width = 640;
  canvas.height = 420;

  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#6A2E58';
    ctx.fillRect(0, 0, 640, 420);

    ctx.strokeStyle = '#E4B89B';
    ctx.lineWidth = 10;
    ctx.strokeRect(22, 22, 596, 376);

    ctx.fillStyle = '#FFF2DE';
    ctx.textAlign = 'center';
    ctx.font = '700 94px Georgia, serif';
    ctx.fillText('40%', 320, 178);

    ctx.fillStyle = '#E4B89B';
    ctx.font = '700 34px system-ui, sans-serif';
    ctx.fillText('ADELANTO YAPE', 320, 246);

    ctx.fillStyle = 'rgba(255,242,222,0.86)';
    ctx.font = '500 24px system-ui, sans-serif';
    ctx.fillText('CONFIRMACIÓN WHATSAPP', 320, 314);
  }

  const tex = new THREE.CanvasTexture(canvas);

  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;

  return tex;
}

function createBotanicalSealTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');

  canvas.width = 512;
  canvas.height = 512;

  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#D5A688';
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = '#263526';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(256, 256, 224, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(38,53,38,0.4)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(256, 256, 186, 0, Math.PI * 2);
    ctx.stroke();

    drawMiniLotusMark(ctx, 256, 206, 1.85, '#263526');

    ctx.fillStyle = '#263526';
    ctx.textAlign = 'center';
    ctx.font = '700 44px Georgia, serif';
    ctx.fillText('MERAKI', 256, 294);

    ctx.font = '600 18px system-ui, sans-serif';
    ctx.fillText('PUEBLO LIBRE · DOMICILIO', 256, 344);
  }

  const tex = new THREE.CanvasTexture(canvas);

  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;

  return tex;
}

export function createMerakiMatteMaterials(maxAnisotropy: number): MerakiMatteMaterials {
  const ceramicGrain = createMineralGrainTexture(256, 175, 245, 3, maxAnisotropy);

  const stoneBump = createMineralGrainTexture(256, 100, 235, 3, maxAnisotropy);

  const linenBump = createLinenWeaveBumpTexture(maxAnisotropy);

  const catalogLeftTex = createCatalogLeftTexture(maxAnisotropy);

  const catalogRightTex = createCatalogRightTexture(maxAnisotropy);

  const merakiCrestTex = createMerakiCrestTexture(maxAnisotropy);

  const clockDialTex = createClockDialTexture(maxAnisotropy);

  const calendarSheetTex = createCalendarSheetTexture(maxAnisotropy);

  const yapeBadgeTex = createYapeBadgeTexture(maxAnisotropy);

  const botanicalSealTex = createBotanicalSealTexture(maxAnisotropy);

  const terracottaMatte = new THREE.MeshPhysicalMaterial({
    color: '#D5A688',
    roughness: 0.78,
    roughnessMap: ceramicGrain,
    bumpMap: stoneBump,
    bumpScale: 0.008,
    metalness: 0.02,
    clearcoat: 0.05,
  });

  const terracottaDeepMatte = new THREE.MeshPhysicalMaterial({
    color: '#A96D4B',
    roughness: 0.82,
    roughnessMap: ceramicGrain,
    bumpMap: stoneBump,
    bumpScale: 0.01,
    metalness: 0.02,
    clearcoat: 0.04,
  });

  const bisquePorcelain = new THREE.MeshPhysicalMaterial({
    color: '#F3ECE0',
    roughness: 0.74,
    roughnessMap: ceramicGrain,
    bumpMap: stoneBump,
    bumpScale: 0.005,
    metalness: 0.01,
    clearcoat: 0.08,
  });

  const sageCeramic = new THREE.MeshPhysicalMaterial({
    color: '#6E856B',
    roughness: 0.76,
    roughnessMap: ceramicGrain,
    bumpMap: stoneBump,
    bumpScale: 0.007,
    metalness: 0.02,
    clearcoat: 0.06,
  });

  const emeraldArch = new THREE.MeshPhysicalMaterial({
    color: '#344934',
    roughness: 0.84,
    roughnessMap: ceramicGrain,
    bumpMap: stoneBump,
    bumpScale: 0.008,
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

  const travertineLight = new THREE.MeshStandardMaterial({
    color: '#E5DCCD',
    roughness: 0.86,
    roughnessMap: ceramicGrain,
    bumpMap: stoneBump,
    bumpScale: 0.012,
    metalness: 0.01,
  });

  const basaltStone = new THREE.MeshPhysicalMaterial({
    color: '#3A413B',
    roughness: 0.84,
    roughnessMap: ceramicGrain,
    bumpMap: stoneBump,
    bumpScale: 0.015,
    metalness: 0.04,
    clearcoat: 0.06,
  });

  const linenCover = new THREE.MeshStandardMaterial({
    color: '#465B46',
    roughness: 0.9,
    bumpMap: linenBump,
    bumpScale: 0.014,
    metalness: 0.01,
  });

  const linenCream = new THREE.MeshStandardMaterial({
    color: '#EFE6D8',
    roughness: 0.92,
    bumpMap: linenBump,
    bumpScale: 0.014,
    metalness: 0.0,
  });

  const frostedGlassSage = new THREE.MeshPhysicalMaterial({
    color: '#738C70',
    roughness: 0.62,
    roughnessMap: ceramicGrain,
    metalness: 0.03,
    clearcoat: 0.14,
  });

  const soyWaxMatte = new THREE.MeshPhysicalMaterial({
    color: '#F7EFE2',
    emissive: '#FFB66E',
    emissiveIntensity: 0.14,
    roughness: 0.72,
    metalness: 0.0,
    clearcoat: 0.05,
  });

  const flameGlow = new THREE.MeshStandardMaterial({
    color: '#FFE6B0',
    emissive: '#FF9838',
    emissiveIntensity: 1.85,
    roughness: 0.35,
  });

  const aromaRibbon = new THREE.MeshPhysicalMaterial({
    color: '#FFF5E8',
    emissive: '#E4B89B',
    emissiveIntensity: 0.18,
    roughness: 0.68,
    transparent: true,
    opacity: 0.46,
    depthWrite: false,
  });

  const eucalyptusMatte = new THREE.MeshPhysicalMaterial({
    color: '#5E7A5B',
    roughness: 0.76,
    roughnessMap: ceramicGrain,
    clearcoat: 0.04,
  });

  const espressoWood = new THREE.MeshStandardMaterial({
    color: '#3B2B23',
    roughness: 0.82,
    bumpMap: stoneBump,
    bumpScale: 0.01,
    metalness: 0.02,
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

  const merakiCrestFace = new THREE.MeshStandardMaterial({
    map: merakiCrestTex,
    roughness: 0.72,
    metalness: 0.04,
  });

  const clockDialFace = new THREE.MeshStandardMaterial({
    map: clockDialTex,
    roughness: 0.78,
    metalness: 0.02,
  });

  const calendarSheetFace = new THREE.MeshStandardMaterial({
    map: calendarSheetTex,
    roughness: 0.86,
    metalness: 0.0,
  });

  const yapeBadgeFace = new THREE.MeshStandardMaterial({
    map: yapeBadgeTex,
    roughness: 0.72,
    metalness: 0.04,
  });

  const botanicalSealFace = new THREE.MeshStandardMaterial({
    map: botanicalSealTex,
    roughness: 0.68,
    metalness: 0.12,
  });

  const allMaterials: THREE.Material[] = [
    terracottaMatte,
    terracottaDeepMatte,
    bisquePorcelain,
    sageCeramic,
    emeraldArch,
    travertineDark,
    travertineLight,
    basaltStone,
    linenCover,
    linenCream,
    frostedGlassSage,
    soyWaxMatte,
    flameGlow,
    aromaRibbon,
    eucalyptusMatte,
    espressoWood,
    satinGold,
    catalogLeftPage,
    catalogRightPage,
    merakiCrestFace,
    clockDialFace,
    calendarSheetFace,
    yapeBadgeFace,
    botanicalSealFace,
  ];

  const allTextures: THREE.Texture[] = [
    ceramicGrain,
    stoneBump,
    linenBump,
    catalogLeftTex,
    catalogRightTex,
    merakiCrestTex,
    clockDialTex,
    calendarSheetTex,
    yapeBadgeTex,
    botanicalSealTex,
  ];

  return {
    terracottaMatte,
    terracottaDeepMatte,
    bisquePorcelain,
    sageCeramic,
    emeraldArch,
    travertineDark,
    travertineLight,
    basaltStone,
    linenCover,
    linenCream,
    frostedGlassSage,
    soyWaxMatte,
    flameGlow,
    aromaRibbon,
    eucalyptusMatte,
    espressoWood,
    satinGold,
    catalogLeftPage,
    catalogRightPage,
    merakiCrestFace,
    clockDialFace,
    calendarSheetFace,
    yapeBadgeFace,
    botanicalSealFace,
    dispose: () => {
      for (const mat of allMaterials) {
        mat.dispose();
      }

      for (const tex of allTextures) {
        tex.dispose();
      }
    },
  };
}
