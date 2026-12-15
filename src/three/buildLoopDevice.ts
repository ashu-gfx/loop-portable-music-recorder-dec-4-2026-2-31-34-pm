import * as THREE from 'three';
import {
  createAcousticMeshTexture,
  createLoopWordmarkTexture,
  createMicroGrainBumpMap,
  createTransportIconTexture,
  TransportSymbol,
} from './proceduralTextures';

export interface LoopDeviceHandle {
  group: THREE.Group;
  interactables: THREE.Object3D[];
  leftKnob: THREE.Group;
  rightKnob: THREE.Group;
  crownKnob: THREE.Group;
  faderThumb: THREE.Mesh;
  statusLedMat: THREE.MeshStandardMaterial;
  buttonMeshes: Record<TransportSymbol, THREE.Group>;
  setButtonPressed: (symbol: TransportSymbol, pressed: boolean) => void;
  setKnobValues: (knobA: number, knobB: number) => void;
  setRecordingActive: (recording: boolean) => void;
  dispose: () => void;
}

/**
 * Builds a rounded rectangle THREE.Shape with an optional 45-degree chamfer on the top-left corner.
 */
function createRoundedSquircleShape(
  width: number,
  height: number,
  radius: number,
  topLeftChamfer = 0,
): THREE.Shape {
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw * 0.45, hh * 0.45);
  const shape = new THREE.Shape();

  if (topLeftChamfer > 0) {
    const c = topLeftChamfer;
    shape.moveTo(-hw + c, hh);
    shape.lineTo(hw - r, hh);
    shape.quadraticCurveTo(hw, hh, hw, hh - r);
    shape.lineTo(hw, -hh + r);
    shape.quadraticCurveTo(hw, -hh, hw - r, -hh);
    shape.lineTo(-hw + r, -hh);
    shape.quadraticCurveTo(-hw, -hh, -hw, -hh + r);
    shape.lineTo(-hw, hh - c);
    shape.lineTo(-hw + c, hh);
  } else {
    shape.moveTo(-hw + r, hh);
    shape.lineTo(hw - r, hh);
    shape.quadraticCurveTo(hw, hh, hw, hh - r);
    shape.lineTo(hw, -hh + r);
    shape.quadraticCurveTo(hw, -hh, hw - r, -hh);
    shape.lineTo(-hw + r, -hh);
    shape.quadraticCurveTo(-hw, -hh, -hw, -hh + r);
    shape.lineTo(-hw, hh - r);
    shape.quadraticCurveTo(-hw, hh, -hw + r, hh);
  }

  return shape;
}

function createCapsuleShape(width: number, height: number): THREE.Shape {
  const r = height / 2;
  const hw = width / 2 - r;
  const s = new THREE.Shape();
  s.absarc(-hw, 0, r, Math.PI / 2, (Math.PI * 3) / 2, false);
  s.lineTo(hw, -r);
  s.absarc(hw, 0, r, -Math.PI / 2, Math.PI / 2, false);
  s.lineTo(-hw, r);
  return s;
}

export function buildLoopDevice(maxAnisotropy = 4): LoopDeviceHandle {
  const group = new THREE.Group();
  group.name = 'LOOP_Recorder';

  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // Procedural textures
  const grainBump = track(createMicroGrainBumpMap(256));
  const acousticMap = track(createAcousticMeshTexture(128));
  const wordmarkTex = track(createLoopWordmarkTexture(maxAnisotropy));

  // Calibrated PBR Materials (varied roughness >= 0.25 between adjacent surfaces)
  const chassisMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x2a2b2e,
      roughness: 0.56,
      metalness: 0.16,
      bumpMap: grainBump,
      bumpScale: 0.0045,
      clearcoat: 0.12,
      clearcoatRoughness: 0.65,
    }),
  );

  const darkFaceplateMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x18191b,
      roughness: 0.34,
      metalness: 0.2,
      bumpMap: grainBump,
      bumpScale: 0.002,
      clearcoat: 0.28,
      clearcoatRoughness: 0.38,
    }),
  );

  const deepCavityMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x0b0c0d,
      roughness: 0.88,
      metalness: 0.04,
    }),
  );

  const speakerMeshMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: acousticMap,
      roughness: 0.88,
      metalness: 0.0,
    }),
  );

  const coralButtonMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xd94b47,
      roughness: 0.34,
      metalness: 0.06,
      clearcoat: 0.22,
      clearcoatRoughness: 0.42,
    }),
  );

  const chromeCapMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xf4f6f8,
      roughness: 0.14,
      metalness: 0.9,
      clearcoat: 0.65,
      clearcoatRoughness: 0.12,
    }),
  );

  const knobMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x2d2e31,
      roughness: 0.42,
      metalness: 0.2,
      bumpMap: grainBump,
      bumpScale: 0.003,
    }),
  );

  const whiteInlayMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf4f5f7,
      roughness: 0.24,
      metalness: 0.05,
      emissive: 0x262629,
      emissiveIntensity: 0.16,
    }),
  );

  const statusLedMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd8dce2,
      emissive: 0x44484d,
      emissiveIntensity: 0.3,
      roughness: 0.2,
      metalness: 0.1,
    }),
  );

  // 1. Primary Silhouette: Main Beveled Chassis (with top-left 45deg corner chamfer)
  const chassisShape = createRoundedSquircleShape(2.42, 3.12, 0.38, 0.54);
  const chassisGeo = track(
    new THREE.ExtrudeGeometry(chassisShape, {
      depth: 0.72,
      bevelEnabled: true,
      bevelThickness: 0.16,
      bevelSize: 0.16,
      bevelSegments: 10,
      curveSegments: 24,
    }),
  );
  chassisGeo.center();
  const chassisMesh = new THREE.Mesh(chassisGeo, chassisMat);
  chassisMesh.castShadow = true;
  chassisMesh.receiveShadow = true;
  group.add(chassisMesh);

  // 2. Side Grip Ribs along upper-left flank & Bottom Chin Vents
  const ribGeo = track(new THREE.BoxGeometry(0.14, 0.042, 0.48));
  for (let i = 0; i < 6; i++) {
    const rib = new THREE.Mesh(ribGeo, deepCavityMat);
    rib.position.set(-1.35, 0.88 - i * 0.095, 0.0);
    group.add(rib);
  }

  // Bottom-left 4 recessed vent grooves on the front-bottom bevel chin
  const ventGeo = track(new THREE.BoxGeometry(0.058, 0.15, 0.22));
  for (let i = 0; i < 4; i++) {
    const vent = new THREE.Mesh(ventGeo, deepCavityMat);
    vent.position.set(-0.98 + i * 0.135, -1.62, 0.32);
    vent.rotation.x = 0.45;
    vent.rotation.z = -0.14;
    group.add(vent);
  }

  // 3. Upper-Center Speaker Grille Assembly (Hollow beveled frame + recessed dish + 5 capsule slots)
  const speakerOuterShape = createRoundedSquircleShape(1.30, 1.12, 0.28, 0);
  const speakerInnerHole = createRoundedSquircleShape(1.06, 0.88, 0.20, 0);
  speakerOuterShape.holes.push(speakerInnerHole);
  const speakerOuterGeo = track(
    new THREE.ExtrudeGeometry(speakerOuterShape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.035,
      bevelSegments: 6,
      curveSegments: 20,
    }),
  );
  speakerOuterGeo.center();
  const speakerBezel = new THREE.Mesh(speakerOuterGeo, chassisMat);
  speakerBezel.position.set(0.02, 0.74, 0.54);
  speakerBezel.castShadow = true;
  speakerBezel.receiveShadow = true;
  group.add(speakerBezel);

  // Inner acoustic dish plate seated inside the hollow bezel
  const dishShape = createRoundedSquircleShape(1.08, 0.90, 0.20, 0);
  const dishGeo = track(
    new THREE.ExtrudeGeometry(dishShape, {
      depth: 0.03,
      bevelEnabled: false,
      curveSegments: 16,
    }),
  );
  dishGeo.center();
  const dishMesh = new THREE.Mesh(dishGeo, speakerMeshMat);
  dishMesh.position.set(0.02, 0.74, 0.525);
  group.add(dishMesh);

  // 5 horizontal capsule cutouts (deep dark acoustic grille slots)
  const slotWidths = [0.64, 0.82, 0.86, 0.82, 0.64];
  const slotOffsetsY = [0.29, 0.145, 0.0, -0.145, -0.29];
  slotWidths.forEach((w, idx) => {
    const capShape = createCapsuleShape(w, 0.086);
    const capGeo = track(
      new THREE.ExtrudeGeometry(capShape, {
        depth: 0.035,
        bevelEnabled: true,
        bevelThickness: 0.008,
        bevelSize: 0.008,
        bevelSegments: 2,
        curveSegments: 12,
      }),
    );
    capGeo.center();
    const slotMesh = new THREE.Mesh(capGeo, deepCavityMat);
    slotMesh.position.set(0.02, 0.74 + slotOffsetsY[idx], 0.548);
    group.add(slotMesh);
  });

  // 4. Vertical LOOP Wordmark on top-right casing face
  const logoPlaneGeo = track(new THREE.PlaneGeometry(0.56, 0.175));
  const logoMat = track(
    new THREE.MeshBasicMaterial({
      map: wordmarkTex,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  const logoMesh = new THREE.Mesh(logoPlaneGeo, logoMat);
  logoMesh.position.set(0.96, 0.92, 0.525);
  logoMesh.rotation.z = Math.PI / 2;
  group.add(logoMesh);

  // 5. Recessed Lower Control Faceplate
  const plateShape = createRoundedSquircleShape(1.94, 1.32, 0.26, 0);
  const plateGeo = track(
    new THREE.ExtrudeGeometry(plateShape, {
      depth: 0.05,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.025,
      bevelSegments: 5,
      curveSegments: 20,
    }),
  );
  plateGeo.center();
  const faceplate = new THREE.Mesh(plateGeo, darkFaceplateMat);
  faceplate.position.set(0.05, -0.78, 0.515);
  faceplate.receiveShadow = true;
  group.add(faceplate);

  // Tiny status LED dot just above left rotary knob (visible in Section 2 frames 00:08)
  const ledGeo = track(new THREE.SphereGeometry(0.026, 16, 16));
  const ledMesh = new THREE.Mesh(ledGeo, statusLedMat);
  ledMesh.position.set(-0.32, -0.02, 0.53);
  group.add(ledMesh);

  // Vertical fader slot on left side of lower faceplate (width > height, rotated 90deg)
  const faderSlotShape = createCapsuleShape(0.76, 0.045);
  const faderSlotGeo = track(
    new THREE.ExtrudeGeometry(faderSlotShape, {
      depth: 0.02,
      bevelEnabled: false,
      curveSegments: 10,
    }),
  );
  faderSlotGeo.center();
  const faderSlot = new THREE.Mesh(faderSlotGeo, deepCavityMat);
  faderSlot.rotation.z = Math.PI / 2;
  faderSlot.position.set(-0.68, -0.78, 0.572);
  group.add(faderSlot);

  const faderThumbGeo = track(new THREE.SphereGeometry(0.036, 16, 16));
  const faderThumb = new THREE.Mesh(faderThumbGeo, whiteInlayMat);
  faderThumb.position.set(-0.68, -0.58, 0.588);
  group.add(faderThumb);

  // 5 white indicator dots around Left Rotary Knob (7 o'clock to 12 o'clock)
  const dotGeo = track(new THREE.CircleGeometry(0.022, 16));
  const dotAngles = [
    Math.PI * 1.12,
    Math.PI * 0.96,
    Math.PI * 0.80,
    Math.PI * 0.64,
    Math.PI * 0.48,
  ];
  dotAngles.forEach((ang) => {
    const dot = new THREE.Mesh(dotGeo, whiteInlayMat);
    const radius = 0.42;
    dot.position.set(-0.22 + Math.cos(ang) * radius, -0.82 + Math.sin(ang) * radius, 0.568);
    group.add(dot);
  });

  // Helper to build each tactile rotary knob with center ridge + white indicator bar
  const buildFrontKnob = (initialAngle: number, name: string): THREE.Group => {
    const kGroup = new THREE.Group();
    kGroup.name = name;

    // Collar recess shadow ring
    const baseRingGeo = track(new THREE.CylinderGeometry(0.34, 0.35, 0.04, 36));
    baseRingGeo.rotateX(Math.PI / 2);
    const baseRing = new THREE.Mesh(baseRingGeo, deepCavityMat);
    kGroup.add(baseRing);

    // Main knob cylinder
    const cylGeo = track(new THREE.CylinderGeometry(0.285, 0.31, 0.16, 36));
    cylGeo.rotateX(Math.PI / 2);
    const cyl = new THREE.Mesh(cylGeo, knobMat);
    cyl.position.z = 0.07;
    cyl.castShadow = true;
    cyl.userData.knobName = name;
    kGroup.add(cyl);

    // Raised grip bar across diameter
    const barShape = createCapsuleShape(0.56, 0.11);
    const barGeo = track(
      new THREE.ExtrudeGeometry(barShape, {
        depth: 0.08,
        bevelEnabled: true,
        bevelThickness: 0.02,
        bevelSize: 0.02,
        bevelSegments: 4,
        curveSegments: 12,
      }),
    );
    barGeo.center();
    const barMesh = new THREE.Mesh(barGeo, knobMat);
    barMesh.position.z = 0.17;
    barMesh.userData.knobName = name;
    kGroup.add(barMesh);

    // Crisp white indicator inlay stripe
    const stripeShape = createCapsuleShape(0.46, 0.028);
    const stripeGeo = track(
      new THREE.ExtrudeGeometry(stripeShape, {
        depth: 0.015,
        bevelEnabled: false,
        curveSegments: 8,
      }),
    );
    stripeGeo.center();
    const stripe = new THREE.Mesh(stripeGeo, whiteInlayMat);
    stripe.position.z = 0.228;
    stripe.userData.knobName = name;
    kGroup.add(stripe);

    kGroup.rotation.z = initialAngle;
    return kGroup;
  };

  const leftKnob = buildFrontKnob(-0.92, 'leftKnob');
  leftKnob.position.set(-0.22, -0.82, 0.565);
  group.add(leftKnob);

  const rightKnob = buildFrontKnob(0.02, 'rightKnob');
  rightKnob.position.set(0.54, -0.82, 0.565);
  group.add(rightKnob);

  // 6. 45° Angled Top-Left Rotary Crown Knob (Coral-Red collar + Chrome cap)
  const crownKnob = new THREE.Group();
  crownKnob.name = 'crownKnob';
  crownKnob.position.set(-1.05, 1.38, 0.0);
  crownKnob.rotation.z = Math.PI / 4; // Pointing outward along the 45-degree chamfer

  // Stepped coral-red anodized collar
  const collarGeo = track(new THREE.CylinderGeometry(0.26, 0.29, 0.24, 36));
  const collarMesh = new THREE.Mesh(collarGeo, coralButtonMat);
  collarMesh.position.y = 0.08;
  collarMesh.castShadow = true;
  collarMesh.userData.knobName = 'crownKnob';
  crownKnob.add(collarMesh);

  // Bright chrome metallic top cap
  const capGeo = track(new THREE.CylinderGeometry(0.22, 0.24, 0.11, 36));
  const capMesh = new THREE.Mesh(capGeo, chromeCapMat);
  capMesh.position.y = 0.24;
  capMesh.userData.knobName = 'crownKnob';
  crownKnob.add(capMesh);

  group.add(crownKnob);

  // 7. Four Coral-Red Transport Buttons along the Left Flank (|<, ●, ||, ▶)
  const transportOrder: TransportSymbol[] = ['prev', 'rec', 'pause', 'play'];
  const buttonYPositions = [0.64, 0.20, -0.24, -0.68];
  const buttonMeshes = {} as Record<TransportSymbol, THREE.Group>;
  const interactables: THREE.Object3D[] = [leftKnob, rightKnob, crownKnob];

  transportOrder.forEach((symbol, index) => {
    const yPos = buttonYPositions[index];

    // Dark recessed pocket around key
    const pocketGeo = track(new THREE.BoxGeometry(0.08, 0.36, 0.42));
    const pocket = new THREE.Mesh(pocketGeo, deepCavityMat);
    pocket.position.set(-1.35, yPos, 0.0);
    group.add(pocket);

    const btnGroup = new THREE.Group();
    btnGroup.name = `btn_${symbol}`;
    btnGroup.position.set(-1.45, yPos, 0.0);

    // Beveled keycap geometry
    const keyShape = createRoundedSquircleShape(0.32, 0.34, 0.05, 0);
    const keyGeo = track(
      new THREE.ExtrudeGeometry(keyShape, {
        depth: 0.22,
        bevelEnabled: true,
        bevelThickness: 0.035,
        bevelSize: 0.03,
        bevelSegments: 4,
        curveSegments: 10,
      }),
    );
    keyGeo.center();
    keyGeo.rotateY(-Math.PI / 2);

    const keyMesh = new THREE.Mesh(keyGeo, coralButtonMat);
    keyMesh.castShadow = true;
    keyMesh.userData.transportSymbol = symbol;
    btnGroup.add(keyMesh);

    // White icon decal on the outer (-X) face of the button
    const iconTex = track(createTransportIconTexture(symbol, maxAnisotropy));
    const iconPlaneGeo = track(new THREE.PlaneGeometry(0.20, 0.20));
    const iconMat = track(
      new THREE.MeshBasicMaterial({
        map: iconTex,
        transparent: true,
        opacity: 0.96,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    );
    const iconPlane = new THREE.Mesh(iconPlaneGeo, iconMat);
    iconPlane.position.set(-0.148, 0, 0);
    iconPlane.rotation.order = 'YXZ';
    iconPlane.rotation.y = -Math.PI / 2;
    iconPlane.rotation.z = Math.PI / 2;
    iconPlane.userData.transportSymbol = symbol;
    btnGroup.add(iconPlane);

    buttonMeshes[symbol] = btnGroup;
    interactables.push(btnGroup);
    group.add(btnGroup);
  });

  const setButtonPressed = (symbol: TransportSymbol, pressed: boolean) => {
    const btn = buttonMeshes[symbol];
    if (!btn) return;
    btn.position.x = pressed ? -1.39 : -1.45;
  };

  const setKnobValues = (knobA: number, knobB: number) => {
    const a = Math.max(0, Math.min(1, knobA));
    const b = Math.max(0, Math.min(1, knobB));
    leftKnob.rotation.z = THREE.MathUtils.lerp(-1.95, 0.65, a);
    rightKnob.rotation.z = THREE.MathUtils.lerp(-1.25, 1.25, b);
    faderThumb.position.y = THREE.MathUtils.lerp(-1.05, -0.52, a);
  };

  const setRecordingActive = (recording: boolean) => {
    if (recording) {
      statusLedMat.color.setHex(0xff5a52);
      statusLedMat.emissive.setHex(0xff3b30);
      statusLedMat.emissiveIntensity = 1.6;
    } else {
      statusLedMat.color.setHex(0xd8dce2);
      statusLedMat.emissive.setHex(0x44484d);
      statusLedMat.emissiveIntensity = 0.3;
    }
  };

  const dispose = () => {
    disposables.forEach((d) => d.dispose());
  };

  return {
    group,
    interactables,
    leftKnob,
    rightKnob,
    crownKnob,
    faderThumb,
    statusLedMat,
    buttonMeshes,
    setButtonPressed,
    setKnobValues,
    setRecordingActive,
    dispose,
  };
}
