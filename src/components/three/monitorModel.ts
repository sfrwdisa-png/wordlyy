import * as THREE from 'three';
import { KEYBOARD_THEMES } from '../../core/keyboardLayouts';
import type {
  InputLanguage,
  KeyboardThemeId,
  SuggestionItem,
  ThemeMode,
} from '../../core/types';
import { createBrushedMetalTexture, createContactShadowTexture } from './textures';

// Сборная 3D-модель настольного компьютера WORDLY (монитор с живым экраном, системный блок, мышь и коврик).

export interface MonitorScreenState {
  text: string;
  inputLanguage: InputLanguage;
  themeMode: ThemeMode;
  keyboardTheme: KeyboardThemeId;
  suggestions: SuggestionItem[];
  sensitiveMode?: boolean;
  lastKey?: string | null;
}

export interface DesktopComputerAssembly {
  root: THREE.Group;
  screenMesh: THREE.Mesh;
  clickableTargets: THREE.Object3D[];
  updateScreen: (state: MonitorScreenState) => void;
  applyTheme: (themeId: KeyboardThemeId, themeMode: ThemeMode, isSoftwareGl: boolean) => void;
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

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    if (para.length === 0) {
      lines.push('');
      continue;
    }
    let current = '';
    for (const ch of para) {
      const candidate = current + ch;
      if (ctx.measureText(candidate).width > maxWidth && current.length > 0) {
        lines.push(current);
        current = ch;
      } else {
        current = candidate;
      }
    }
    lines.push(current);
  }
  return lines;
}

export function createDesktopComputerAssembly(
  maxAnisotropy: number,
  initialTheme: KeyboardThemeId,
  initialThemeMode: ThemeMode,
  isSoftwareGl: boolean
): DesktopComputerAssembly {
  const root = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  const metalTex = createBrushedMetalTexture(maxAnisotropy);
  const shadowTex = createContactShadowTexture();
  disposables.push(metalTex, shadowTex);

  // 1. Большой настольный коврик (Desk Mat)
  const matShape = buildRoundedRectShape(17.6, 10.2, 0.45);
  const matGeo = new THREE.ExtrudeGeometry(matShape, {
    depth: 0.04,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  matGeo.rotateX(Math.PI / 2);
  const deskMatMaterial = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.88,
    metalness: 0.04,
  });
  const deskMatMesh = new THREE.Mesh(matGeo, deskMatMaterial);
  deskMatMesh.position.set(0.9, 0.055, -1.9);
  deskMatMesh.receiveShadow = !isSoftwareGl;
  root.add(deskMatMesh);
  disposables.push(matGeo, deskMatMaterial);

  // 2. Монитор WORDLY Studio Display (7 составных частей)
  const monitorGroup = new THREE.Group();
  monitorGroup.position.set(0, 0, -5.5);

  const aluminumMat = new THREE.MeshStandardMaterial({
    color: 0xdbe3ee,
    roughness: 0.28,
    metalness: 0.86,
    bumpMap: metalTex,
    bumpScale: 0.006,
  });
  const darkTrimMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.34,
    metalness: 0.25,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    roughness: 0.25,
    metalness: 0.72,
  });
  disposables.push(aluminumMat, darkTrimMat, accentMat);

  // Контактная тень под стойкой монитора
  const standShadowGeo = new THREE.PlaneGeometry(5.6, 3.2);
  const standShadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.45,
  });
  const standShadow = new THREE.Mesh(standShadowGeo, standShadowMat);
  standShadow.rotation.x = -Math.PI / 2;
  standShadow.position.set(0, 0.072, 0.1);
  monitorGroup.add(standShadow);
  disposables.push(standShadowGeo, standShadowMat);

  // Основание стойки
  const baseShape = buildRoundedRectShape(4.4, 2.2, 0.2);
  const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
    depth: 0.1,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.025,
    bevelSegments: 2,
  });
  baseGeo.rotateX(Math.PI / 2);
  const baseMesh = new THREE.Mesh(baseGeo, aluminumMat);
  baseMesh.position.set(0, 0.19, 0.15);
  baseMesh.castShadow = !isSoftwareGl;
  baseMesh.receiveShadow = !isSoftwareGl;
  monitorGroup.add(baseMesh);
  disposables.push(baseGeo);

  // Наклонная ножка монитора
  const armGeo = new THREE.BoxGeometry(1.15, 3.4, 0.22);
  const armMesh = new THREE.Mesh(armGeo, aluminumMat);
  armMesh.position.set(0, 1.85, -0.35);
  armMesh.rotation.x = -0.14;
  armMesh.castShadow = !isSoftwareGl;
  monitorGroup.add(armMesh);
  disposables.push(armGeo);

  // Корпус дисплея (голова, слегка наклонённая на пользователя)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 3.75, 0.1);
  headGroup.rotation.x = -0.06;

  const panelW = 11.4;
  const panelH = 6.2;

  const chassisShape = buildRoundedRectShape(panelW, panelH, 0.26);
  const chassisGeo = new THREE.ExtrudeGeometry(chassisShape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  const chassisMesh = new THREE.Mesh(chassisGeo, aluminumMat);
  chassisMesh.position.z = -0.26;
  chassisMesh.castShadow = !isSoftwareGl;
  chassisMesh.receiveShadow = !isSoftwareGl;
  headGroup.add(chassisMesh);
  disposables.push(chassisGeo);

  // Тёмная стеклянная рамка экрана
  const frameShape = buildRoundedRectShape(panelW - 0.16, panelH - 0.16, 0.18);
  const frameGeo = new THREE.ExtrudeGeometry(frameShape, {
    depth: 0.03,
    bevelEnabled: false,
  });
  const frameMesh = new THREE.Mesh(frameGeo, darkTrimMat);
  frameMesh.position.z = 0.055;
  headGroup.add(frameMesh);
  disposables.push(frameGeo);

  // Нижний индикатор питания + акцентная полоска
  const ledGeo = new THREE.BoxGeometry(0.45, 0.04, 0.02);
  const ledMesh = new THREE.Mesh(ledGeo, accentMat);
  ledMesh.position.set(0, -panelH / 2 + 0.14, 0.095);
  headGroup.add(ledMesh);
  disposables.push(ledGeo);

  // Живой динамический экран монитора (CanvasTexture)
  const screenCanvas = document.createElement('canvas');
  screenCanvas.width = 1024;
  screenCanvas.height = 560;
  const screenCtx = screenCanvas.getContext('2d')!;

  const screenTex = new THREE.CanvasTexture(screenCanvas);
  screenTex.colorSpace = THREE.SRGBColorSpace;
  screenTex.anisotropy = maxAnisotropy;
  disposables.push(screenTex);

  const screenGeo = new THREE.PlaneGeometry(panelW - 0.46, panelH - 0.56);
  const screenMat = new THREE.MeshStandardMaterial({
    map: screenTex,
    color: 0xffffff,
    emissive: 0xffffff,
    emissiveMap: screenTex,
    emissiveIntensity: 0.2,
    roughness: 0.24,
    metalness: 0.02,
  });
  const screenMesh = new THREE.Mesh(screenGeo, screenMat);
  screenMesh.position.set(0, 0.04, 0.098);
  screenMesh.userData.isMonitorScreen = true;
  headGroup.add(screenMesh);
  disposables.push(screenGeo, screenMat);

  monitorGroup.add(headGroup);
  root.add(monitorGroup);

  // 3. Компактный системный блок Workstation Mini-Tower справа от монитора
  const towerGroup = new THREE.Group();
  towerGroup.position.set(7.45, 0, -4.6);

  const towerShadowGeo = new THREE.PlaneGeometry(3.4, 3.4);
  const towerShadow = new THREE.Mesh(towerShadowGeo, standShadowMat);
  towerShadow.rotation.x = -Math.PI / 2;
  towerShadow.position.y = 0.072;
  towerGroup.add(towerShadow);
  disposables.push(towerShadowGeo);

  const towerShape = buildRoundedRectShape(2.2, 2.2, 0.28);
  const towerGeo = new THREE.ExtrudeGeometry(towerShape, {
    depth: 1.55,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.05,
    bevelSegments: 2,
  });
  towerGeo.rotateX(Math.PI / 2);
  const towerBody = new THREE.Mesh(towerGeo, aluminumMat);
  towerBody.position.y = 1.67;
  towerBody.castShadow = !isSoftwareGl;
  towerBody.receiveShadow = !isSoftwareGl;
  towerGroup.add(towerBody);
  disposables.push(towerGeo);

  const ventGeo = new THREE.BoxGeometry(2.24, 0.16, 2.24);
  const ventMesh = new THREE.Mesh(ventGeo, darkTrimMat);
  ventMesh.position.y = 0.22;
  towerGroup.add(ventMesh);
  disposables.push(ventGeo);

  const frontBarGeo = new THREE.BoxGeometry(0.95, 0.05, 0.04);
  const frontBarMesh = new THREE.Mesh(frontBarGeo, accentMat);
  frontBarMesh.position.set(0, 0.42, 1.13);
  towerGroup.add(frontBarMesh);
  disposables.push(frontBarGeo);

  root.add(towerGroup);

  // 4. Беспроводная мышь справа от клавиатуры
  const mouseGroup = new THREE.Group();
  mouseGroup.position.set(7.45, 0.08, 0.3);

  const mouseShape = buildRoundedRectShape(1.1, 1.95, 0.46);
  const mouseGeo = new THREE.ExtrudeGeometry(mouseShape, {
    depth: 0.32,
    bevelEnabled: true,
    bevelThickness: 0.09,
    bevelSize: 0.07,
    bevelSegments: 2,
  });
  mouseGeo.rotateX(Math.PI / 2);
  const mouseBody = new THREE.Mesh(mouseGeo, aluminumMat);
  mouseBody.position.y = 0.42;
  mouseBody.castShadow = !isSoftwareGl;
  mouseGroup.add(mouseBody);
  disposables.push(mouseGeo);

  const wheelGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.12, 14);
  wheelGeo.rotateZ(Math.PI / 2);
  const wheelMesh = new THREE.Mesh(wheelGeo, accentMat);
  wheelMesh.position.set(0, 0.48, -0.45);
  mouseGroup.add(wheelMesh);
  disposables.push(wheelGeo);

  root.add(mouseGroup);

  // Отрисовка живого интерфейса внутри экрана 3D-компьютера
  let lastRenderedSignature = '';

  const updateScreen = (state: MonitorScreenState) => {
    const sugSig = state.suggestions.map((s) => s.word).join('|');
    const sig = `${state.text}::${state.inputLanguage}::${state.themeMode}::${state.keyboardTheme}::${sugSig}::${Boolean(
      state.sensitiveMode
    )}::${state.lastKey ?? ''}`;
    if (sig === lastRenderedSignature) return;
    lastRenderedSignature = sig;

    const themeCfg = KEYBOARD_THEMES[state.keyboardTheme];
    const isDark = state.themeMode === 'dark';
    const W = screenCanvas.width;
    const H = screenCanvas.height;

    // Обои рабочего стола компьютера (Liquid Glass градиент)
    const bgGrad = screenCtx.createLinearGradient(0, 0, W, H);
    if (isDark) {
      bgGrad.addColorStop(0, '#07101f');
      bgGrad.addColorStop(0.55, '#0f1c33');
      bgGrad.addColorStop(1, '#10243e');
    } else {
      bgGrad.addColorStop(0, '#dcebfa');
      bgGrad.addColorStop(0.5, '#eaf2fb');
      bgGrad.addColorStop(1, '#d5e4f5');
    }
    screenCtx.fillStyle = bgGrad;
    screenCtx.fillRect(0, 0, W, H);

    // Мягкие световые пятна для стеклянной глубины
    const orb1 = screenCtx.createRadialGradient(200, 120, 10, 200, 120, 290);
    orb1.addColorStop(0, isDark ? 'rgba(56,189,248,0.22)' : 'rgba(14,165,233,0.24)');
    orb1.addColorStop(1, 'rgba(0,0,0,0)');
    screenCtx.fillStyle = orb1;
    screenCtx.fillRect(0, 0, W, H);

    const orb2 = screenCtx.createRadialGradient(840, 420, 10, 840, 420, 320);
    orb2.addColorStop(0, isDark ? 'rgba(99,102,241,0.18)' : 'rgba(59,130,246,0.18)');
    orb2.addColorStop(1, 'rgba(0,0,0,0)');
    screenCtx.fillStyle = orb2;
    screenCtx.fillRect(0, 0, W, H);

    // Верхняя системная панель рабочего стола
    screenCtx.fillStyle = isDark ? 'rgba(15,23,42,0.72)' : 'rgba(255,255,255,0.72)';
    screenCtx.fillRect(0, 0, W, 42);
    screenCtx.fillStyle = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)';
    screenCtx.fillRect(0, 42, W, 1);

    screenCtx.fillStyle = isDark ? '#f8fafc' : '#0f172a';
    screenCtx.font = '700 18px "Plus Jakarta Sans", sans-serif';
    screenCtx.textBaseline = 'middle';
    screenCtx.textAlign = 'left';
    screenCtx.fillText('WORDLY OS · Desktop Writer', 24, 21);

    screenCtx.textAlign = 'right';
    screenCtx.font = '600 16px "JetBrains Mono", monospace';
    screenCtx.fillStyle = themeCfg.accentHex;
    const langTag =
      state.inputLanguage === 'tg'
        ? 'TG · Тоҷикӣ'
        : state.inputLanguage === 'ru'
        ? 'RU · ЙЦУКЕН'
        : 'EN · QWERTY';
    screenCtx.fillText(`${langTag}  |  OFFLINE READY`, W - 24, 21);

    // Стеклянное окно текстового редактора на рабочем столе 3D-компьютера
    const winX = 48;
    const winY = 68;
    const winW = W - 96;
    const winH = H - 110;

    screenCtx.save();
    screenCtx.fillStyle = isDark ? 'rgba(15, 23, 42, 0.78)' : 'rgba(255, 255, 255, 0.78)';
    screenCtx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.16)' : 'rgba(255, 255, 255, 0.9)';
    screenCtx.lineWidth = 2;
    screenCtx.beginPath();
    screenCtx.roundRect(winX, winY, winW, winH, 20);
    screenCtx.fill();
    screenCtx.stroke();

    // Шапка окна редактора
    screenCtx.fillStyle = isDark ? 'rgba(30, 41, 59, 0.65)' : 'rgba(241, 245, 249, 0.85)';
    screenCtx.beginPath();
    screenCtx.roundRect(winX, winY, winW, 48, [20, 20, 0, 0]);
    screenCtx.fill();

    // Кнопки окна (чисто декоративные маркеры окна редактора)
    const dotColors = ['#ef4444', '#f59e0b', '#10b981'];
    dotColors.forEach((col, i) => {
      screenCtx.beginPath();
      screenCtx.arc(winX + 28 + i * 22, winY + 24, 6, 0, Math.PI * 2);
      screenCtx.fillStyle = col;
      screenCtx.fill();
    });

    screenCtx.textAlign = 'left';
    screenCtx.fillStyle = isDark ? '#cbd5e1' : '#334155';
    screenCtx.font = '600 16px "Manrope", sans-serif';
    screenCtx.fillText(
      state.sensitiveMode
        ? 'Protected Input (History & AI Blocked)'
        : 'Live Note — wordly-draft.txt',
      winX + 106,
      winY + 24
    );

    if (state.lastKey) {
      screenCtx.textAlign = 'right';
      screenCtx.font = '600 14px "JetBrains Mono", monospace';
      screenCtx.fillStyle = themeCfg.accentHex;
      screenCtx.fillText(`KEY: ${state.lastKey}`, winX + winW - 22, winY + 24);
    }

    // Область набираемого текста
    const padX = winX + 32;
    const textTop = winY + 76;
    const textMaxW = winW - 64;

    screenCtx.textAlign = 'left';
    screenCtx.textBaseline = 'top';
    screenCtx.font = '500 28px "Manrope", sans-serif';

    const displayString = state.sensitiveMode
      ? state.text.replace(/[^\s]/g, '•')
      : state.text;

    if (!displayString) {
      screenCtx.fillStyle = isDark ? 'rgba(148,163,184,0.65)' : 'rgba(100,116,139,0.7)';
      screenCtx.fillText('Печатайте текст — он сразу появится здесь...', padX, textTop);
      // Курсор
      screenCtx.fillStyle = themeCfg.accentHex;
      screenCtx.fillRect(padX, textTop + 40, 3, 30);
    } else {
      const lines = wrapTextLines(screenCtx, displayString, textMaxW);
      const maxVisibleLines = 7;
      const visible = lines.slice(-maxVisibleLines);

      screenCtx.fillStyle = isDark ? '#f8fafc' : '#0f172a';
      visible.forEach((line, idx) => {
        screenCtx.fillText(line, padX, textTop + idx * 38);
      });

      const lastLine = visible[visible.length - 1] ?? '';
      const cursorX = padX + screenCtx.measureText(lastLine).width + 4;
      const cursorY = textTop + (visible.length - 1) * 38 + 2;
      screenCtx.fillStyle = themeCfg.accentHex;
      screenCtx.fillRect(Math.min(cursorX, padX + textMaxW), cursorY, 3, 30);
    }

    // Нижняя панель подсказок на экране компьютера
    const barY = winY + winH - 58;
    screenCtx.fillStyle = isDark ? 'rgba(30, 41, 59, 0.72)' : 'rgba(241, 245, 249, 0.9)';
    screenCtx.beginPath();
    screenCtx.roundRect(winX + 16, barY, winW - 32, 42, 12);
    screenCtx.fill();

    let chipX = winX + 28;
    screenCtx.font = '600 16px "Manrope", sans-serif';
    screenCtx.textBaseline = 'middle';
    if (state.suggestions.length === 0) {
      screenCtx.fillStyle = isDark ? '#94a3b8' : '#64748b';
      screenCtx.fillText('WORDLY Offline Prediction Bar', chipX, barY + 21);
    } else {
      for (const s of state.suggestions.slice(0, 4)) {
        const label = s.word.length > 18 ? `${s.word.slice(0, 17)}…` : s.word;
        const tw = screenCtx.measureText(label).width + 24;
        if (chipX + tw > winX + winW - 30) break;
        screenCtx.fillStyle = isDark ? 'rgba(15,23,42,0.85)' : '#ffffff';
        screenCtx.beginPath();
        screenCtx.roundRect(chipX, barY + 6, tw, 30, 8);
        screenCtx.fill();
        screenCtx.fillStyle = isDark ? '#e2e8f0' : '#0f172a';
        screenCtx.fillText(label, chipX + 12, barY + 21);
        chipX += tw + 10;
      }
    }

    screenCtx.restore();
    screenTex.needsUpdate = true;
  };

  const applyTheme = (
    themeId: KeyboardThemeId,
    themeMode: ThemeMode,
    _softwareGl: boolean
  ) => {
    const t = KEYBOARD_THEMES[themeId];
    aluminumMat.color.set(
      themeMode === 'dark' && t.finishType === 'glass' ? '#334155' : t.chassisHex
    );
    aluminumMat.metalness = t.finishType === 'matte' ? 0.28 : 0.85;
    aluminumMat.roughness = t.finishType === 'matte' ? 0.65 : 0.26;
    accentMat.color.set(t.accentHex);
    deskMatMaterial.color.set(themeMode === 'dark' ? 0x111827 : 0x334155);
    screenMat.emissiveIntensity = themeMode === 'dark' ? 0.36 : 0.18;
  };

  applyTheme(initialTheme, initialThemeMode, isSoftwareGl);

  const dispose = () => {
    disposables.forEach((d) => d.dispose());
  };

  return {
    root,
    screenMesh,
    clickableTargets: [screenMesh],
    updateScreen,
    applyTheme,
    dispose,
  };
}
