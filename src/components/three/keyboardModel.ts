import * as THREE from 'three';
import { KEYBOARD_THEMES } from '../../core/keyboardLayouts';
import type { InputLanguage, KeyboardThemeId } from '../../core/types';
import {
  createBrushedMetalTexture,
  createContactShadowTexture,
  createKeyLegendTexture,
  createPcbTexture,
} from './textures';

// Сборная 3D-модель клавиатуры WORDLY Studio 65 (10 композитных слоёв и элементов).

export interface KeyCapSpec {
  id: string;
  en: string;
  ru?: string;
  tg?: string;
  row: number;
  x: number;
  z: number;
  widthU: number;
  isAccent?: boolean;
}

export interface KeyMeshRecord {
  spec: KeyCapSpec;
  capGroup: THREE.Group;
  capTopMesh: THREE.Mesh;
  baseY: number;
  pressAmount: number;
  targetPress: number;
}

export interface KeyboardAssembly {
  root: THREE.Group;
  layerBottomChassis: THREE.Group;
  layerFoam: THREE.Group;
  layerPcb: THREE.Group;
  layerPlate: THREE.Group;
  layerSwitches: THREE.Group;
  layerKeycaps: THREE.Group;
  layerTopBezel: THREE.Group;
  layerEncoder: THREE.Group;
  layerCable: THREE.Group;
  keyRecords: KeyMeshRecord[];
  clickableMeshes: THREE.Object3D[];
  applyTheme: (themeId: KeyboardThemeId, inputLang: InputLanguage, isSoftwareGl: boolean) => void;
  updateExplodeAndKeys: (explodeFactor: number, dt: number) => boolean;
  triggerKeyPress: (keyLabelOrId: string) => void;
  dispose: () => void;
}

function buildRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

function generateLayoutSpecs(): KeyCapSpec[] {
  const pitch = 0.72;
  const specs: KeyCapSpec[] = [];

  const rows: Array<{
    zIndex: number;
    keys: Array<{ id: string; en: string; ru?: string; tg?: string; u?: number; accent?: boolean }>;
  }> = [
    {
      zIndex: -2,
      keys: [
        { id: 'esc', en: 'ESC', u: 1, accent: true },
        { id: '1', en: '1', u: 1 },
        { id: '2', en: '2', u: 1 },
        { id: '3', en: '3', u: 1 },
        { id: '4', en: '4', u: 1 },
        { id: '5', en: '5', u: 1 },
        { id: '6', en: '6', u: 1 },
        { id: '7', en: '7', u: 1 },
        { id: '8', en: '8', u: 1 },
        { id: '9', en: '9', u: 1 },
        { id: '0', en: '0', u: 1 },
        { id: '-', en: '-', u: 1 },
        { id: 'backspace', en: 'DEL', u: 1.8 },
      ],
    },
    {
      zIndex: -1,
      keys: [
        { id: 'tab', en: 'TAB', u: 1.4 },
        { id: 'q', en: 'Q', ru: 'Й', tg: 'Й' },
        { id: 'w', en: 'W', ru: 'Ц', tg: 'Ҷ' },
        { id: 'e', en: 'E', ru: 'У', tg: 'У' },
        { id: 'r', en: 'R', ru: 'К', tg: 'К' },
        { id: 't', en: 'T', ru: 'Е', tg: 'Е' },
        { id: 'y', en: 'Y', ru: 'Н', tg: 'Н' },
        { id: 'u', en: 'U', ru: 'Г', tg: 'Г' },
        { id: 'i', en: 'I', ru: 'Ш', tg: 'Ш' },
        { id: 'o', en: 'O', ru: 'Щ', tg: 'Қ' },
        { id: 'p', en: 'P', ru: 'З', tg: 'З' },
        { id: '[', en: '[', ru: 'Х', tg: 'Ғ' },
        { id: ']', en: ']', ru: 'Ъ', tg: 'Ў', u: 1.4 },
      ],
    },
    {
      zIndex: 0,
      keys: [
        { id: 'caps', en: 'LANG', u: 1.65 },
        { id: 'a', en: 'A', ru: 'Ф', tg: 'Ф' },
        { id: 's', en: 'S', ru: 'Ы', tg: 'Ӣ' },
        { id: 'd', en: 'D', ru: 'В', tg: 'В' },
        { id: 'f', en: 'F', ru: 'А', tg: 'А' },
        { id: 'g', en: 'G', ru: 'П', tg: 'П' },
        { id: 'h', en: 'H', ru: 'Р', tg: 'Р' },
        { id: 'j', en: 'J', ru: 'О', tg: 'О' },
        { id: 'k', en: 'K', ru: 'Л', tg: 'Л' },
        { id: 'l', en: 'L', ru: 'Д', tg: 'Д' },
        { id: ';', en: ';', ru: 'Ж', tg: 'Ж' },
        { id: 'enter', en: 'ENTER', u: 2.15, accent: true },
      ],
    },
    {
      zIndex: 1,
      keys: [
        { id: 'shift', en: 'SHIFT', u: 2.0 },
        { id: 'z', en: 'Z', ru: 'Я', tg: 'Я' },
        { id: 'x', en: 'X', ru: 'Ч', tg: 'Ч' },
        { id: 'c', en: 'C', ru: 'С', tg: 'С' },
        { id: 'v', en: 'V', ru: 'М', tg: 'М' },
        { id: 'b', en: 'B', ru: 'И', tg: 'И' },
        { id: 'n', en: 'N', ru: 'Т', tg: 'Т' },
        { id: 'm', en: 'M', ru: 'Ь', tg: 'Ҳ' },
        { id: ',', en: ',', ru: 'Б', tg: 'Б' },
        { id: '.', en: '.', ru: 'Ю', tg: 'Ю' },
        { id: 'up', en: '▲', u: 1.0 },
        { id: 'ai', en: 'AI', u: 1.8, accent: true },
      ],
    },
    {
      zIndex: 2,
      keys: [
        { id: 'ctrl', en: 'FN', u: 1.25 },
        { id: 'alt', en: 'OPT', u: 1.25 },
        { id: 'space', en: 'WORDLY', u: 6.2 },
        { id: 'left', en: '◀', u: 1.0 },
        { id: 'down', en: '▼', u: 1.0 },
        { id: 'right', en: '▶', u: 1.0 },
        { id: 'sym', en: '123', u: 1.6 },
      ],
    },
  ];

  rows.forEach((rowObj) => {
    const totalUnits = rowObj.keys.reduce((acc, k) => acc + (k.u ?? 1), 0);
    let cursorX = -(totalUnits * pitch) / 2;
    rowObj.keys.forEach((k) => {
      const u = k.u ?? 1;
      const centerX = cursorX + (u * pitch) / 2;
      specs.push({
        id: k.id,
        en: k.en,
        ru: k.ru,
        tg: k.tg,
        row: rowObj.zIndex,
        x: centerX,
        z: rowObj.zIndex * pitch,
        widthU: u,
        isAccent: k.accent,
      });
      cursorX += u * pitch;
    });
  });

  return specs;
}

export function createKeyboardAssembly(
  maxAnisotropy: number,
  initialTheme: KeyboardThemeId,
  initialLang: InputLanguage,
  isSoftwareGl: boolean
): KeyboardAssembly {
  const root = new THREE.Group();

  const disposables: Array<{ dispose: () => void }> = [];
  const legendTextures: THREE.Texture[] = [];

  const metalTex = createBrushedMetalTexture(maxAnisotropy);
  const pcbTex = createPcbTexture(maxAnisotropy);
  const shadowTex = createContactShadowTexture();
  disposables.push(metalTex, pcbTex, shadowTex);

  const boardW = 11.4;
  const boardD = 4.55;

  // 1. Нижний корпус из анодированного алюминия + 4 ножки (опора на y = 0)
  const layerBottomChassis = new THREE.Group();
  const chassisShape = buildRoundedRectShape(boardW, boardD, 0.28);
  const chassisGeo = new THREE.ExtrudeGeometry(chassisShape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.06,
    bevelSegments: 3,
  });
  chassisGeo.rotateX(Math.PI / 2);
  const chassisMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.32,
    metalness: 0.85,
    bumpMap: metalTex,
    bumpScale: 0.008,
  });
  const chassisMesh = new THREE.Mesh(chassisGeo, chassisMat);
  chassisMesh.position.y = 0.44;
  chassisMesh.castShadow = !isSoftwareGl;
  chassisMesh.receiveShadow = !isSoftwareGl;
  layerBottomChassis.add(chassisMesh);

  const footGeo = new THREE.CylinderGeometry(0.18, 0.2, 0.06, 18);
  const footMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.9,
    metalness: 0.05,
  });
  const footOffsets: [number, number][] = [
    [-4.6, -1.7],
    [4.6, -1.7],
    [-4.6, 1.7],
    [4.6, 1.7],
  ];
  footOffsets.forEach(([fx, fz]) => {
    const foot = new THREE.Mesh(footGeo, footMat);
    foot.position.set(fx, 0.03, fz);
    layerBottomChassis.add(foot);
  });
  disposables.push(chassisGeo, chassisMat, footGeo, footMat);

  // Мягкая контактная тень на уровне стола
  const shadowGeo = new THREE.PlaneGeometry(12.8, 6.2);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.55,
  });
  const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.012;
  root.add(shadowPlane);
  disposables.push(shadowGeo, shadowMat);

  // 2. Акустический слой Poron
  const layerFoam = new THREE.Group();
  const foamGeo = new THREE.BoxGeometry(boardW - 0.5, 0.06, boardD - 0.5);
  const foamMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    roughness: 0.92,
    metalness: 0.0,
  });
  const foamMesh = new THREE.Mesh(foamGeo, foamMat);
  foamMesh.position.y = 0.48;
  layerFoam.add(foamMesh);
  disposables.push(foamGeo, foamMat);

  // 3. Печатная плата PCB
  const layerPcb = new THREE.Group();
  const pcbGeo = new THREE.BoxGeometry(boardW - 0.42, 0.07, boardD - 0.42);
  const pcbMat = new THREE.MeshStandardMaterial({
    map: pcbTex,
    color: 0xffffff,
    roughness: 0.48,
    metalness: 0.25,
  });
  const pcbMesh = new THREE.Mesh(pcbGeo, pcbMat);
  pcbMesh.position.y = 0.56;
  layerPcb.add(pcbMesh);
  disposables.push(pcbGeo, pcbMat);

  // 4. Металлическая пластина (Switch Plate)
  const layerPlate = new THREE.Group();
  const plateGeo = new THREE.BoxGeometry(boardW - 0.46, 0.06, boardD - 0.46);
  const plateMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.22,
    metalness: 0.88,
    bumpMap: metalTex,
    bumpScale: 0.005,
  });
  const plateMesh = new THREE.Mesh(plateGeo, plateMat);
  plateMesh.position.y = 0.65;
  layerPlate.add(plateMesh);
  disposables.push(plateGeo, plateMat);

  // 5. Тактильные переключатели (InstancedMesh для > 20 одинаковых объектов)
  const layerSwitches = new THREE.Group();
  const specs = generateLayoutSpecs();

  const swHousingGeo = new THREE.BoxGeometry(0.38, 0.22, 0.38);
  const swHousingMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.35,
    metalness: 0.1,
    transparent: true,
    opacity: 0.85,
  });
  const swStemGeo = new THREE.BoxGeometry(0.16, 0.14, 0.16);
  const swStemMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    roughness: 0.3,
    metalness: 0.15,
  });

  const switchHousingInst = new THREE.InstancedMesh(
    swHousingGeo,
    swHousingMat,
    specs.length
  );
  const switchStemInst = new THREE.InstancedMesh(
    swStemGeo,
    swStemMat,
    specs.length
  );
  const dummy = new THREE.Object3D();
  specs.forEach((s, idx) => {
    dummy.position.set(s.x, 0.78, s.z);
    dummy.updateMatrix();
    switchHousingInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(s.x, 0.92, s.z);
    dummy.updateMatrix();
    switchStemInst.setMatrixAt(idx, dummy.matrix);
  });
  switchHousingInst.instanceMatrix.needsUpdate = true;
  switchStemInst.instanceMatrix.needsUpdate = true;
  switchHousingInst.computeBoundingSphere();
  switchStemInst.computeBoundingSphere();
  layerSwitches.add(switchHousingInst, switchStemInst);
  disposables.push(swHousingGeo, swHousingMat, swStemGeo, swStemMat);

  // 6. Скульптурные клавиши (с поддержкой анимации нажатия и raycast)
  const layerKeycaps = new THREE.Group();
  const keyRecords: KeyMeshRecord[] = [];
  const clickableMeshes: THREE.Object3D[] = [];

  const unitCapBodyMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    roughness: 0.25,
    metalness: 0.05,
    clearcoat: 0.65,
    clearcoatRoughness: 0.15,
  });
  const accentCapBodyMat = new THREE.MeshPhysicalMaterial({
    color: 0x0284c7,
    roughness: 0.28,
    metalness: 0.12,
    clearcoat: 0.55,
  });
  disposables.push(unitCapBodyMat, accentCapBodyMat);

  specs.forEach((spec) => {
    const capGroup = new THREE.Group();
    const capW = spec.widthU * 0.72 - 0.06;
    const capD = 0.64;

    const bodyShape = buildRoundedRectShape(capW, capD, 0.07);
    const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 2,
    });
    bodyGeo.rotateX(Math.PI / 2);
    const bodyMesh = new THREE.Mesh(
      bodyGeo,
      spec.isAccent ? accentCapBodyMat : unitCapBodyMat
    );
    bodyMesh.castShadow = !isSoftwareGl;
    bodyMesh.receiveShadow = !isSoftwareGl;
    bodyMesh.userData.keyId = spec.id;
    bodyMesh.userData.keyLabel = spec.en;

    const topGeo = new THREE.PlaneGeometry(capW - 0.08, capD - 0.1);
    const topMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.35,
      metalness: 0.05,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const topMesh = new THREE.Mesh(topGeo, topMat);
    topMesh.rotation.x = -Math.PI / 2;
    topMesh.position.y = 0.045;
    topMesh.userData.keyId = spec.id;
    topMesh.userData.keyLabel = spec.en;

    capGroup.add(bodyMesh, topMesh);
    capGroup.position.set(spec.x, 1.18, spec.z);
    layerKeycaps.add(capGroup);

    clickableMeshes.push(bodyMesh, topMesh);
    keyRecords.push({
      spec,
      capGroup,
      capTopMesh: topMesh,
      baseY: 1.18,
      pressAmount: 0,
      targetPress: 0,
    });
    disposables.push(bodyGeo, topGeo, topMat);
  });

  // 7. Верхняя рамка Liquid Glass / Anodized Bezel
  const layerTopBezel = new THREE.Group();
  const outerBezel = buildRoundedRectShape(boardW + 0.12, boardD + 0.12, 0.3);
  const innerWindow = buildRoundedRectShape(boardW - 0.44, boardD - 0.44, 0.14);
  outerBezel.holes.push(innerWindow);

  const bezelGeo = new THREE.ExtrudeGeometry(outerBezel, {
    depth: 0.32,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  bezelGeo.rotateX(Math.PI / 2);

  const bezelMat = new THREE.MeshPhysicalMaterial({
    color: 0xf1f5f9,
    roughness: 0.12,
    metalness: 0.15,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    transmission: isSoftwareGl ? 0 : 0.65,
    transparent: true,
    opacity: isSoftwareGl ? 0.55 : 1.0,
    ior: 1.5,
    thickness: 0.6,
  });
  const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
  bezelMesh.position.y = 0.96;
  layerTopBezel.add(bezelMesh);
  disposables.push(bezelGeo, bezelMat);

  // 8. Поворотный энкодер (LatheGeometry)
  const layerEncoder = new THREE.Group();
  const knobProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.24, 0),
    new THREE.Vector2(0.24, 0.24),
    new THREE.Vector2(0.2, 0.28),
    new THREE.Vector2(0, 0.28),
  ];
  const knobGeo = new THREE.LatheGeometry(knobProfile, 28);
  const knobMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.24,
    metalness: 0.9,
  });
  const knobMesh = new THREE.Mesh(knobGeo, knobMat);
  knobMesh.position.set(5.15, 0.98, -1.88);

  const ringGeo = new THREE.TorusGeometry(0.24, 0.02, 12, 28);
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    roughness: 0.25,
    metalness: 0.85,
  });
  const ringMesh = new THREE.Mesh(ringGeo, ringMat);
  ringMesh.rotation.x = Math.PI / 2;
  ringMesh.position.set(5.15, 1.02, -1.88);
  layerEncoder.add(knobMesh, ringMesh);
  disposables.push(knobGeo, knobMat, ringGeo, ringMat);

  // 9. Плетёный USB-C кабель (TubeGeometry)
  const layerCable = new THREE.Group();
  const plugGeo = new THREE.BoxGeometry(0.55, 0.16, 0.42);
  const plugMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.35,
    metalness: 0.75,
  });
  const plugMesh = new THREE.Mesh(plugGeo, plugMat);
  plugMesh.position.set(-3.4, 0.34, -boardD / 2 - 0.18);

  const cablePoints = [
    new THREE.Vector3(-3.4, 0.34, -boardD / 2 - 0.35),
    new THREE.Vector3(-3.4, 0.12, -boardD / 2 - 1.1),
    new THREE.Vector3(-2.4, 0.07, -boardD / 2 - 1.8),
    new THREE.Vector3(0.4, 0.07, -boardD / 2 - 2.1),
    new THREE.Vector3(3.2, 0.07, -boardD / 2 - 2.6),
  ];
  const cableCurve = new THREE.CatmullRomCurve3(cablePoints);
  const cableGeo = new THREE.TubeGeometry(cableCurve, 44, 0.065, 10, false);
  const cableMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.78,
    metalness: 0.1,
  });
  const cableMesh = new THREE.Mesh(cableGeo, cableMat);
  layerCable.add(plugMesh, cableMesh);
  disposables.push(plugGeo, plugMat, cableGeo, cableMat);

  root.add(
    layerBottomChassis,
    layerFoam,
    layerPcb,
    layerPlate,
    layerSwitches,
    layerKeycaps,
    layerTopBezel,
    layerEncoder,
    layerCable
  );

  // Применение темы и раскладки EN / RU
  const applyTheme = (
    themeId: KeyboardThemeId,
    inputLang: InputLanguage,
    softwareGl: boolean
  ) => {
    const t = KEYBOARD_THEMES[themeId];
    chassisMat.color.set(t.chassisHex);
    chassisMat.metalness = t.finishType === 'matte' ? 0.25 : 0.85;
    chassisMat.roughness = t.finishType === 'matte' ? 0.72 : 0.28;

    unitCapBodyMat.color.set(t.keycapHex);
    unitCapBodyMat.roughness = t.finishType === 'matte' ? 0.65 : 0.2;
    unitCapBodyMat.clearcoat = t.finishType === 'glass' ? 0.95 : 0.35;

    accentCapBodyMat.color.set(t.accentHex);
    swStemMat.color.set(t.accentHex);
    ringMat.color.set(t.accentHex);

    bezelMat.color.set(t.chassisHex);
    if (t.finishType === 'glass') {
      bezelMat.transmission = softwareGl ? 0 : 0.72;
      bezelMat.transparent = true;
      bezelMat.opacity = softwareGl ? 0.52 : 1.0;
      bezelMat.metalness = 0.08;
    } else {
      bezelMat.transmission = 0;
      bezelMat.transparent = false;
      bezelMat.opacity = 1.0;
      bezelMat.metalness = t.finishType === 'anodized' ? 0.82 : 0.15;
      bezelMat.roughness = t.finishType === 'anodized' ? 0.28 : 0.68;
    }

    // Обновляем текстуры легенд на клавишах
    while (legendTextures.length > 0) {
      legendTextures.pop()?.dispose();
    }

    keyRecords.forEach((rec) => {
      const mat = rec.capTopMesh.material as THREE.MeshStandardMaterial;
      const bg = rec.spec.isAccent ? t.accentHex : t.keycapHex;
      const fg = rec.spec.isAccent ? '#ffffff' : t.legendHex;

      const primary =
        inputLang === 'tg' && rec.spec.tg
          ? rec.spec.tg
          : inputLang === 'ru' && rec.spec.ru
          ? rec.spec.ru
          : rec.spec.en;
      const secondary =
        inputLang === 'tg' && rec.spec.tg
          ? rec.spec.en
          : inputLang === 'ru' && rec.spec.ru
          ? rec.spec.en
          : rec.spec.tg ?? rec.spec.ru;

      rec.capTopMesh.userData.keyLabel = primary;

      const tex = createKeyLegendTexture(
        primary,
        secondary,
        bg,
        fg,
        maxAnisotropy,
        rec.spec.widthU
      );
      legendTextures.push(tex);
      mat.map = tex;
      mat.needsUpdate = true;
    });
  };

  applyTheme(initialTheme, initialLang, isSoftwareGl);

  let currentExplode = 0;

  const updateExplodeAndKeys = (explodeTarget: number, dt: number): boolean => {
    const prevExplode = currentExplode;
    currentExplode = THREE.MathUtils.damp(currentExplode, explodeTarget, 8, dt);

    layerBottomChassis.position.y = -currentExplode * 0.6;
    layerFoam.position.y = -currentExplode * 0.15;
    layerPcb.position.y = currentExplode * 0.3;
    layerPlate.position.y = currentExplode * 0.8;
    layerSwitches.position.y = currentExplode * 1.35;
    layerKeycaps.position.y = currentExplode * 2.15;
    layerTopBezel.position.y = currentExplode * 1.65;
    layerEncoder.position.y = currentExplode * 2.25;

    let keysMoving = false;
    for (const rec of keyRecords) {
      if (rec.targetPress > 0) {
        rec.targetPress = Math.max(0, rec.targetPress - dt * 4.5);
        keysMoving = true;
      }
      const nextPress = THREE.MathUtils.damp(rec.pressAmount, rec.targetPress, 18, dt);
      if (Math.abs(nextPress - rec.pressAmount) > 0.0005) {
        keysMoving = true;
      }
      rec.pressAmount = nextPress;
      rec.capGroup.position.y = rec.baseY - rec.pressAmount * 0.14;
    }

    const explodeMoving = Math.abs(currentExplode - explodeTarget) > 0.002 ||
      Math.abs(currentExplode - prevExplode) > 0.0005;

    return explodeMoving || keysMoving;
  };

  const triggerKeyPress = (keyLabelOrId: string) => {
    const needle = keyLabelOrId.toLowerCase();
    for (const rec of keyRecords) {
      if (
        rec.spec.id === needle ||
        rec.spec.en.toLowerCase() === needle ||
        rec.spec.ru?.toLowerCase() === needle ||
        rec.spec.tg?.toLowerCase() === needle
      ) {
        rec.targetPress = 1;
        rec.pressAmount = 0.85;
      }
    }
  };

  const dispose = () => {
    disposables.forEach((d) => d.dispose());
    legendTextures.forEach((t) => t.dispose());
  };

  return {
    root,
    layerBottomChassis,
    layerFoam,
    layerPcb,
    layerPlate,
    layerSwitches,
    layerKeycaps,
    layerTopBezel,
    layerEncoder,
    layerCable,
    keyRecords,
    clickableMeshes,
    applyTheme,
    updateExplodeAndKeys,
    triggerKeyPress,
    dispose,
  };
}
