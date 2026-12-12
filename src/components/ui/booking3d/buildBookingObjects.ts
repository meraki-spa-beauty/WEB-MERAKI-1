import * as THREE from 'three';
import { LoopSubdivision } from 'three-subdivide';
import type { MerakiMatteMaterials } from './materialsAndTextures';

export type BookingStepKind = 'select' | 'schedule' | 'relax';

export interface BookingScene3DInstance {
  sceneGroup: THREE.Group;
  update: (elapsed: number, delta: number, pointerX: number, pointerY: number) => void;
  dispose: () => void;
}

interface StepBuildResult {
  root: THREE.Group;
  updateStep: (elapsed: number) => void;
}

function subdivideAndTrack(
  baseGeo: THREE.BufferGeometry,
  iterations: number,
  geometries: THREE.BufferGeometry[],
  uvSmooth = true,
): THREE.BufferGeometry {
  const subdivided = LoopSubdivision.modify(baseGeo, iterations, {
    split: true,
    uvSmooth,
    preserveEdges: false,
  });

  baseGeo.dispose();
  geometries.push(subdivided);

  return subdivided;
}

function createFlutedLatheGeometry(
  profilePoints: THREE.Vector2[],
  radialSegments: number,
  fluteCount: number,
  fluteDepth: number,
  fluteStartRatio: number,
  fluteEndRatio: number,
  geometries: THREE.BufferGeometry[],
): THREE.BufferGeometry {
  const spline = new THREE.SplineCurve(profilePoints);

  const sampled = spline.getPoints(64);

  const latheGeo = new THREE.LatheGeometry(sampled, radialSegments);

  if (fluteCount > 0 && fluteDepth > 0) {
    const pos = latheGeo.attributes.position;

    let minY = Infinity;

    let maxY = -Infinity;

    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);

      if (y < minY) minY = y;

      if (y > maxY) maxY = y;
    }

    const spanY = Math.max(maxY - minY, 0.0001);

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);

      const y = pos.getY(i);

      const z = pos.getZ(i);

      const normY = (y - minY) / spanY;

      if (normY > fluteStartRatio && normY < fluteEndRatio) {
        const localRatio = (normY - fluteStartRatio) / (fluteEndRatio - fluteStartRatio);

        const envelope = Math.sin(localRatio * Math.PI);

        const theta = Math.atan2(z, x);

        const factor = 1 + fluteDepth * envelope * Math.cos(theta * fluteCount);

        pos.setX(i, x * factor);
        pos.setZ(i, z * factor);
      }
    }

    pos.needsUpdate = true;
    latheGeo.computeVertexNormals();
  }

  geometries.push(latheGeo);

  return latheGeo;
}

function createCurvedSheetGeometry(
  width: number,
  height: number,
  archDirection: -1 | 1,
  geometries: THREE.BufferGeometry[],
): THREE.BufferGeometry {
  const basePlane = new THREE.PlaneGeometry(width, height, 24, 16);

  const pos = basePlane.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);

    const normX = x / width + 0.5;

    const spineDrop = Math.sin(normX * Math.PI) * 0.085;

    const curl = Math.pow(normX, 2) * 0.032 * archDirection;

    pos.setZ(i, spineDrop - curl);
  }

  pos.needsUpdate = true;
  basePlane.computeVertexNormals();

  return subdivideAndTrack(basePlane, 1, geometries, true);
}

function createRoundedPlaqueGeometry(
  width: number,
  height: number,
  radius: number,
  depth: number,
  geometries: THREE.BufferGeometry[],
): THREE.ExtrudeGeometry {
  const hw = width * 0.5;

  const hh = height * 0.5;

  const r = Math.min(radius, hw * 0.45, hh * 0.45);

  const outline = new THREE.Shape();

  outline.moveTo(-hw + r, -hh);
  outline.lineTo(hw - r, -hh);
  outline.quadraticCurveTo(hw, -hh, hw, -hh + r);
  outline.lineTo(hw, hh - r);
  outline.quadraticCurveTo(hw, hh, hw - r, hh);
  outline.lineTo(-hw + r, hh);
  outline.quadraticCurveTo(-hw, hh, -hw, hh - r);
  outline.lineTo(-hw, -hh + r);
  outline.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const geo = new THREE.ExtrudeGeometry(outline, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.016,
    bevelSize: 0.016,
    bevelSegments: 8,
    curveSegments: 40,
  });

  geo.center();
  geometries.push(geo);

  return geo;
}

/**
 * Paso 01: Único elemento protagonista — Catálogo oficial abierto con lomo dorado,
 * selección animada y listón de seda terracota, escalado para llenar el nodo circular.
 */
function buildSelectStepObjects(
  materials: MerakiMatteMaterials,
  geometries: THREE.BufferGeometry[],
): StepBuildResult {
  const root = new THREE.Group();

  const catalogRig = new THREE.Group();

  catalogRig.position.set(0, 0.06, 0);
  catalogRig.rotation.set(-0.28, 0.14, -0.03);
  catalogRig.scale.setScalar(1.42);

  const coverBackGeo = subdivideAndTrack(
    new THREE.BoxGeometry(1.16, 0.82, 0.036, 6, 4, 2),
    1,
    geometries,
  );

  const coverMesh = new THREE.Mesh(coverBackGeo, materials.linenCover);

  coverMesh.castShadow = true;
  coverMesh.receiveShadow = true;
  catalogRig.add(coverMesh);

  const spineGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.81, 48);

  geometries.push(spineGeo);

  const spineMesh = new THREE.Mesh(spineGeo, materials.satinGold);

  spineMesh.position.set(0, 0, 0.014);
  catalogRig.add(spineMesh);

  const leftPageGeo = createCurvedSheetGeometry(0.52, 0.74, -1, geometries);

  const leftPage = new THREE.Mesh(leftPageGeo, materials.catalogLeftPage);

  leftPage.position.set(-0.27, 0, 0.026);
  leftPage.castShadow = true;
  catalogRig.add(leftPage);

  const rightPageGeo = createCurvedSheetGeometry(0.52, 0.74, 1, geometries);

  const rightPage = new THREE.Mesh(rightPageGeo, materials.catalogRightPage);

  rightPage.position.set(0.27, 0, 0.026);
  rightPage.castShadow = true;
  catalogRig.add(rightPage);

  const selectorFrameGeo = createRoundedPlaqueGeometry(0.4, 0.12, 0.024, 0.014, geometries);

  const selectorFrame = new THREE.Mesh(selectorFrameGeo, materials.terracottaDeepMatte);

  selectorFrame.position.set(0.27, 0.11, 0.088);
  catalogRig.add(selectorFrame);

  const ribbonCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.37, 0.045),
    new THREE.Vector3(0.03, -0.49, 0.095),
    new THREE.Vector3(-0.025, -0.61, 0.145),
    new THREE.Vector3(0.035, -0.71, 0.12),
  ]);

  const ribbonGeo = new THREE.TubeGeometry(ribbonCurve, 48, 0.017, 14, false);

  geometries.push(ribbonGeo);

  const ribbonMesh = new THREE.Mesh(ribbonGeo, materials.terracottaMatte);

  catalogRig.add(ribbonMesh);
  root.add(catalogRig);

  const updateStep = (elapsed: number) => {
    const cycle = (elapsed * 0.48) % 3;

    const smoothIdx = Math.floor(cycle);

    const frac = cycle - smoothIdx;

    const easedFrac = frac < 0.72 ? 0 : Math.sin(((frac - 0.72) / 0.28) * (Math.PI * 0.5));

    const positionsY = [0.11, -0.02, -0.15];

    const currentY = positionsY[smoothIdx % 3] ?? 0.11;

    const nextY = positionsY[(smoothIdx + 1) % 3] ?? 0.11;

    selectorFrame.position.y = THREE.MathUtils.lerp(currentY, nextY, easedFrac);
    selectorFrame.scale.setScalar(1 + Math.sin(elapsed * 2.8) * 0.03);

    catalogRig.position.y = 0.06 + Math.sin(elapsed * 1.15) * 0.036;
    catalogRig.rotation.y = 0.14 + Math.sin(elapsed * 0.72) * 0.12;
    ribbonMesh.rotation.z = Math.sin(elapsed * 1.9) * 0.065;
  };

  return { root, updateStep };
}

/**
 * Paso 02: Único elemento protagonista — Reloj escultórico de porcelana mate
 * y bronce satinado marcando la jornada continua 06:00 – 20:00.
 */
function buildScheduleStepObjects(
  materials: MerakiMatteMaterials,
  geometries: THREE.BufferGeometry[],
): StepBuildResult {
  const root = new THREE.Group();

  const clockGroup = new THREE.Group();

  clockGroup.position.set(0, -0.04, 0);
  clockGroup.rotation.set(-0.08, 0.16, 0);
  clockGroup.scale.setScalar(1.66);

  const clockBezelProfile = [
    new THREE.Vector2(0.02, -0.1),
    new THREE.Vector2(0.38, -0.1),
    new THREE.Vector2(0.44, -0.06),
    new THREE.Vector2(0.45, 0.045),
    new THREE.Vector2(0.41, 0.1),
    new THREE.Vector2(0.35, 0.1),
    new THREE.Vector2(0.34, 0.055),
    new THREE.Vector2(0, 0.055),
  ];

  const clockCaseGeo = createFlutedLatheGeometry(
    clockBezelProfile,
    128,
    36,
    0.024,
    0.25,
    0.75,
    geometries,
  );

  const clockCaseMesh = new THREE.Mesh(clockCaseGeo, materials.bisquePorcelain);

  clockCaseMesh.rotation.x = Math.PI / 2;
  clockCaseMesh.castShadow = true;
  clockCaseMesh.receiveShadow = true;
  clockGroup.add(clockCaseMesh);

  const clockTrimGeo = new THREE.TorusGeometry(0.38, 0.016, 24, 128);

  geometries.push(clockTrimGeo);

  const clockTrim = new THREE.Mesh(clockTrimGeo, materials.satinGold);

  clockTrim.position.z = 0.098;
  clockGroup.add(clockTrim);

  const dialGeo = new THREE.CircleGeometry(0.345, 96);

  geometries.push(dialGeo);

  const dialMesh = new THREE.Mesh(dialGeo, materials.clockDialFace);

  dialMesh.position.z = 0.068;
  clockGroup.add(dialMesh);

  // Crown finial on top of the porcelain timepiece
  const crownGeo = new THREE.CylinderGeometry(0.042, 0.052, 0.07, 48);

  geometries.push(crownGeo);

  const crownMesh = new THREE.Mesh(crownGeo, materials.satinGold);

  crownMesh.position.set(0, 0.455, 0);
  clockGroup.add(crownMesh);

  const crownRingGeo = new THREE.TorusGeometry(0.062, 0.012, 18, 64);

  geometries.push(crownRingGeo);

  const crownRing = new THREE.Mesh(crownRingGeo, materials.satinGold);

  crownRing.position.set(0, 0.51, 0);
  clockGroup.add(crownRing);

  // Hour & minute sculpted hands
  const hourPivot = new THREE.Group();

  hourPivot.position.z = 0.086;

  const hourHandGeo = createRoundedPlaqueGeometry(0.028, 0.17, 0.011, 0.012, geometries);

  const hourHand = new THREE.Mesh(hourHandGeo, materials.travertineDark);

  hourHand.position.y = 0.068;
  hourPivot.add(hourHand);
  clockGroup.add(hourPivot);

  const minutePivot = new THREE.Group();

  minutePivot.position.z = 0.098;

  const minuteHandGeo = createRoundedPlaqueGeometry(0.02, 0.245, 0.008, 0.009, geometries);

  const minuteHand = new THREE.Mesh(minuteHandGeo, materials.terracottaDeepMatte);

  minuteHand.position.y = 0.1;
  minutePivot.add(minuteHand);
  clockGroup.add(minutePivot);

  const centerCapGeo = new THREE.SphereGeometry(0.028, 32, 24);

  geometries.push(centerCapGeo);

  const centerCap = new THREE.Mesh(centerCapGeo, materials.satinGold);

  centerCap.position.z = 0.106;
  clockGroup.add(centerCap);
  root.add(clockGroup);

  const updateStep = (elapsed: number) => {
    minutePivot.rotation.z = -elapsed * 0.9;
    hourPivot.rotation.z = -0.68 - elapsed * 0.15;

    clockGroup.position.y = -0.04 + Math.sin(elapsed * 1.1) * 0.028;
    clockGroup.rotation.y = 0.16 + Math.sin(elapsed * 0.72) * 0.14;
  };

  return { root, updateStep };
}

/**
 * Paso 03: Único elemento protagonista — Vela botánica acanalada en terracota mate
 * con flama viva y estelas aromáticas ascendentes para transmitir calma total.
 */
function buildRelaxStepObjects(
  materials: MerakiMatteMaterials,
  geometries: THREE.BufferGeometry[],
): StepBuildResult {
  const root = new THREE.Group();

  const candleGroup = new THREE.Group();

  candleGroup.position.set(0, -0.62, 0);
  candleGroup.scale.setScalar(1.44);

  const candleProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.28, 0),
    new THREE.Vector2(0.32, 0.045),
    new THREE.Vector2(0.335, 0.29),
    new THREE.Vector2(0.32, 0.5),
    new THREE.Vector2(0.295, 0.535),
    new THREE.Vector2(0.255, 0.535),
    new THREE.Vector2(0.245, 0.455),
    new THREE.Vector2(0, 0.455),
  ];

  const candleGeo = createFlutedLatheGeometry(
    candleProfile,
    128,
    30,
    0.044,
    0.12,
    0.82,
    geometries,
  );

  const candleMesh = new THREE.Mesh(candleGeo, materials.terracottaMatte);

  candleMesh.castShadow = true;
  candleMesh.receiveShadow = true;
  candleGroup.add(candleMesh);

  const collarGeo = new THREE.TorusGeometry(0.295, 0.01, 18, 96);

  geometries.push(collarGeo);

  const collarMesh = new THREE.Mesh(collarGeo, materials.satinGold);

  collarMesh.rotation.x = Math.PI / 2;
  collarMesh.position.y = 0.534;
  candleGroup.add(collarMesh);

  const waxGeo = new THREE.CylinderGeometry(0.246, 0.246, 0.045, 96);

  geometries.push(waxGeo);

  const waxMesh = new THREE.Mesh(waxGeo, materials.soyWaxMatte);

  waxMesh.position.y = 0.452;
  candleGroup.add(waxMesh);

  const wickGeo = new THREE.CylinderGeometry(0.011, 0.014, 0.07, 20);

  geometries.push(wickGeo);

  const wickMesh = new THREE.Mesh(wickGeo, materials.espressoWood);

  wickMesh.position.y = 0.495;
  candleGroup.add(wickMesh);

  const flameBase = new THREE.SphereGeometry(0.044, 18, 14);

  const flamePos = flameBase.attributes.position;

  for (let i = 0; i < flamePos.count; i++) {
    const x = flamePos.getX(i);

    const y = flamePos.getY(i);

    const z = flamePos.getZ(i);

    const taper = y > 0 ? Math.max(0.18, 1 - y * 13) : 1;

    flamePos.setXYZ(i, x * taper, y * 1.95, z * taper);
  }

  flamePos.needsUpdate = true;
  flameBase.computeVertexNormals();

  const flameGeo = subdivideAndTrack(flameBase, 1, geometries, false);

  const flamePivot = new THREE.Group();

  flamePivot.position.y = 0.54;

  const flameMesh = new THREE.Mesh(flameGeo, materials.flameGlow);

  flameMesh.position.y = 0.055;
  flamePivot.add(flameMesh);

  const candleLight = new THREE.PointLight('#FFB36B', 1.15, 2.6, 2);

  candleLight.position.y = 0.16;
  flamePivot.add(candleLight);
  candleGroup.add(flamePivot);

  const ribbonGroup = new THREE.Group();

  ribbonGroup.position.y = 0.63;

  for (let strand = 0; strand < 2; strand++) {
    const phase = strand * Math.PI;

    const pts: THREE.Vector3[] = [];

    for (let i = 0; i <= 28; i++) {
      const t = i / 28;

      const rad = 0.052 + Math.sin(t * Math.PI) * 0.088;

      const ang = t * Math.PI * 2.3 + phase;

      pts.push(new THREE.Vector3(Math.cos(ang) * rad, t * 0.46, Math.sin(ang) * rad));
    }

    const curve = new THREE.CatmullRomCurve3(pts);

    const ribbonGeo = new THREE.TubeGeometry(curve, 72, 0.014, 16, false);

    geometries.push(ribbonGeo);

    const ribbonMesh = new THREE.Mesh(ribbonGeo, materials.aromaRibbon);

    ribbonGroup.add(ribbonMesh);
  }

  candleGroup.add(ribbonGroup);
  root.add(candleGroup);

  const updateStep = (elapsed: number) => {
    flamePivot.rotation.z = Math.sin(elapsed * 5.2) * 0.085 + Math.cos(elapsed * 8.1) * 0.042;
    flamePivot.scale.y = 0.94 + Math.sin(elapsed * 6.4) * 0.12;
    candleLight.intensity = 1.0 + Math.sin(elapsed * 7.2) * 0.2;

    candleGroup.position.y = -0.62 + Math.sin(elapsed * 1.1) * 0.024;
    ribbonGroup.rotation.y = elapsed * 0.58;
    ribbonGroup.position.y = 0.63 + Math.sin(elapsed * 1.4) * 0.03;
  };

  return { root, updateStep };
}

export function buildBookingObjectsScene(
  step: BookingStepKind,
  materials: MerakiMatteMaterials,
): BookingScene3DInstance {
  const geometries: THREE.BufferGeometry[] = [];

  const sceneGroup = new THREE.Group();

  sceneGroup.position.set(0, 0, 0);

  let updateStep: (elapsed: number) => void;

  if (step === 'select') {
    const built = buildSelectStepObjects(materials, geometries);

    sceneGroup.add(built.root);
    updateStep = built.updateStep;
  } else if (step === 'schedule') {
    const built = buildScheduleStepObjects(materials, geometries);

    sceneGroup.add(built.root);
    updateStep = built.updateStep;
  } else {
    const built = buildRelaxStepObjects(materials, geometries);

    sceneGroup.add(built.root);
    updateStep = built.updateStep;
  }

  let currentRotY = 0;

  let currentRotX = 0;

  const update = (elapsed: number, delta: number, pointerX: number, pointerY: number) => {
    const safeDelta = Math.min(delta, 0.08);

    const idleYaw = Math.sin(elapsed * 0.52) * 0.08;

    const targetRotY = idleYaw + pointerX * 0.28;

    const targetRotX = pointerY * 0.12;

    currentRotY = THREE.MathUtils.damp(currentRotY, targetRotY, 5.2, safeDelta);
    currentRotX = THREE.MathUtils.damp(currentRotX, targetRotX, 5.2, safeDelta);

    sceneGroup.rotation.y = currentRotY;
    sceneGroup.rotation.x = currentRotX;

    updateStep(elapsed);
  };

  const dispose = () => {
    for (const geo of geometries) {
      geo.dispose();
    }
  };

  return {
    sceneGroup,
    update,
    dispose,
  };
}
