import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Box, Monitor, RotateCcw } from 'lucide-react';
import type {
  InputLanguage,
  KeyboardThemeId,
  SuggestionItem,
  ThemeMode,
  UiLanguage,
} from '../../core/types';
import { createKeyboardAssembly, type KeyboardAssembly } from './keyboardModel';
import {
  createDesktopComputerAssembly,
  type DesktopComputerAssembly,
} from './monitorModel';

interface DeskWorkspace3DProps {
  uiLanguage: UiLanguage;
  inputLanguage: InputLanguage;
  themeMode: ThemeMode;
  keyboardTheme: KeyboardThemeId;
  editorText: string;
  suggestions: SuggestionItem[];
  sensitiveMode: boolean;
  lastTriggeredKey?: { token: number; key: string } | null;
  onVirtual3DKeyPress: (keyId: string, label: string) => void;
  onOpenFullStudio: () => void;
}

type DeskCamPreset = 'desk' | 'screen' | 'keyboard';

const DESK_CAMERAS: Record<
  DeskCamPreset,
  { pos: [number, number, number]; target: [number, number, number]; labelEn: string; labelRu: string }
> = {
  desk: {
    pos: [5.4, 6.2, 13.8],
    target: [0.35, 2.35, -2.6],
    labelEn: 'Desk View',
    labelRu: 'Рабочий стол',
  },
  screen: {
    pos: [0.0, 4.1, 6.4],
    target: [0.0, 3.65, -5.4],
    labelEn: 'Monitor',
    labelRu: 'Экран ПК',
  },
  keyboard: {
    pos: [3.2, 5.4, 6.2],
    target: [0.0, 0.5, 0.0],
    labelEn: 'Keyboard',
    labelRu: 'Клавиатура',
  },
};

const _camPosGoal = new THREE.Vector3();
const _camLookGoal = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
}

export const DeskWorkspace3D: React.FC<DeskWorkspace3DProps> = ({
  uiLanguage,
  inputLanguage,
  themeMode,
  keyboardTheme,
  editorText,
  suggestions,
  sensitiveMode,
  lastTriggeredKey,
  onVirtual3DKeyPress,
  onOpenFullStudio,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [camPreset, setCamPreset] = useState<DeskCamPreset>('desk');
  const [lastKeyLabel, setLastKeyLabel] = useState<string | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const onVirtual3DKeyPressRef = useRef(onVirtual3DKeyPress);
  onVirtual3DKeyPressRef.current = onVirtual3DKeyPress;

  const isSoftwareGlRef = useRef(false);
  const keyboardRef = useRef<KeyboardAssembly | null>(null);
  const computerRef = useRef<DesktopComputerAssembly | null>(null);
  const requestRenderRef = useRef<() => void>(() => {});
  const sceneRefs = useRef<{
    scene?: THREE.Scene;
    deskMat?: THREE.MeshStandardMaterial;
  }>({});
  const cameraGoalRef = useRef<{
    active: boolean;
    pos: THREE.Vector3;
    target: THREE.Vector3;
  }>({
    active: false,
    pos: new THREE.Vector3(...DESK_CAMERAS.desk.pos),
    target: new THREE.Vector3(...DESK_CAMERAS.desk.target),
  });

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    isSoftwareGlRef.current = isSoftwareGl;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 340;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.94;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const bgHex = themeMode === 'dark' ? 0x09101f : 0xd9e5f2;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.016);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(...DESK_CAMERAS.desk.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...DESK_CAMERAS.desk.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 4.2;
    controls.maxDistance = 22;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;
    controls.update();

    // Освещение рабочего стола: тёплый ключ + холодное заполнение
    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x334155, 0.58);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff5e8, 1.08);
    keyLight.position.set(8, 13, 8);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -11;
    keyLight.shadow.camera.right = 11;
    keyLight.shadow.camera.top = 9;
    keyLight.shadow.camera.bottom = -9;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.78);
    rimLight.position.set(-9, 6, -8);
    scene.add(rimLight);

    // Столешница
    const deskGeo = new THREE.CircleGeometry(42, 48);
    const deskMat = new THREE.MeshStandardMaterial({
      color: themeMode === 'dark' ? 0x111827 : 0xcad6e6,
      roughness: 0.82,
      metalness: 0.05,
    });
    const deskMesh = new THREE.Mesh(deskGeo, deskMat);
    deskMesh.rotation.x = -Math.PI / 2;
    deskMesh.receiveShadow = !isSoftwareGl;
    scene.add(deskMesh);

    sceneRefs.current = { scene, deskMat };

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const keyboard = createKeyboardAssembly(
      maxAnisotropy,
      keyboardTheme,
      inputLanguage,
      isSoftwareGl
    );
    keyboard.root.position.set(0, 0.06, 0);
    keyboardRef.current = keyboard;
    scene.add(keyboard.root);

    const computer = createDesktopComputerAssembly(
      maxAnisotropy,
      keyboardTheme,
      themeMode,
      isSoftwareGl
    );
    computerRef.current = computer;
    scene.add(computer.root);

    computer.updateScreen({
      text: editorText,
      inputLanguage,
      themeMode,
      keyboardTheme,
      suggestions,
      sensitiveMode,
      lastKey: null,
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const s = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (s === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;

        const now = performance.now();
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        let needsMore = false;
        if (cameraGoalRef.current.active) {
          _camPosGoal.copy(cameraGoalRef.current.pos);
          _camLookGoal.copy(cameraGoalRef.current.target);
          const alpha = 1 - Math.exp(-7 * dt);
          camera.position.lerp(_camPosGoal, alpha);
          controls.target.lerp(_camLookGoal, alpha);
          if (
            camera.position.distanceTo(_camPosGoal) < 0.03 &&
            controls.target.distanceTo(_camLookGoal) < 0.03
          ) {
            camera.position.copy(_camPosGoal);
            controls.target.copy(_camLookGoal);
            cameraGoalRef.current.active = false;
          } else {
            needsMore = true;
          }
        }

        if (controls.update() && controls.enableDamping) {
          needsMore = true;
        }
        if (keyboard.updateExplodeAndKeys(0, dt)) {
          needsMore = true;
        }

        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty || needsMore) {
            requestRender();
          }
        };
        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    }

    requestRenderRef.current = requestRender;
    requestRender();

    const onControlsStart = () => {
      cameraGoalRef.current.active = false;
    };
    const onControlsChange = () => requestRender();
    controls.addEventListener('start', onControlsStart);
    controls.addEventListener('change', onControlsChange);

    // Raycast клика по 3D-клавиатуре прямо на рабочем столе
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const onPointerDown = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(keyboard.clickableMeshes, false);
      if (hits.length > 0) {
        const hit = hits[0].object;
        const keyId = String(hit.userData.keyId || '');
        const keyLabel = String(hit.userData.keyLabel || keyId);
        if (keyId) {
          keyboard.triggerKeyPress(keyId);
          setLastKeyLabel(keyLabel);
          onVirtual3DKeyPressRef.current(keyId, keyLabel);
          requestRender();
        }
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || 720;
      const h = container.clientHeight || 340;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.render(scene, camera);
    });
    resizeObserver.observe(container);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlsStart);
      controls.removeEventListener('change', onControlsChange);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      controls.dispose();
      keyboard.dispose();
      computer.dispose();
      deskGeo.dispose();
      deskMat.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Синхронизация живого экрана 3D-компьютера при вводе текста и подсказках
  useEffect(() => {
    computerRef.current?.updateScreen({
      text: editorText,
      inputLanguage,
      themeMode,
      keyboardTheme,
      suggestions,
      sensitiveMode,
      lastKey: lastKeyLabel,
    });
    requestRenderRef.current();
  }, [editorText, inputLanguage, themeMode, keyboardTheme, suggestions, sensitiveMode, lastKeyLabel]);

  // Синхронизация 3D-клавиатуры и корпуса компьютера с темой и раскладкой
  useEffect(() => {
    keyboardRef.current?.applyTheme(
      keyboardTheme,
      inputLanguage,
      isSoftwareGlRef.current
    );
    computerRef.current?.applyTheme(
      keyboardTheme,
      themeMode,
      isSoftwareGlRef.current
    );
    const { scene, deskMat } = sceneRefs.current;
    if (scene && deskMat) {
      const bgHex = themeMode === 'dark' ? 0x09101f : 0xd9e5f2;
      scene.background = new THREE.Color(bgHex);
      scene.fog = new THREE.FogExp2(bgHex, 0.016);
      deskMat.color.setHex(themeMode === 'dark' ? 0x111827 : 0xcad6e6);
    }
    requestRenderRef.current();
  }, [keyboardTheme, inputLanguage, themeMode]);

  // Анимация нажатия клавиши на 3D-клавиатуре при вводе в текстовом поле / 2D-клавиатуре
  useEffect(() => {
    if (!lastTriggeredKey?.key) return;
    keyboardRef.current?.triggerKeyPress(lastTriggeredKey.key);
    setLastKeyLabel(lastTriggeredKey.key.toUpperCase());
    requestRenderRef.current();
  }, [lastTriggeredKey]);

  const handleSelectCamera = (preset: DeskCamPreset) => {
    setCamPreset(preset);
    const c = DESK_CAMERAS[preset];
    cameraGoalRef.current = {
      active: true,
      pos: new THREE.Vector3(...c.pos),
      target: new THREE.Vector3(...c.target),
    };
    requestRenderRef.current();
  };

  return (
    <div
      className="relative rounded-2xl overflow-hidden border border-white/60 dark:border-slate-700/70 shadow-lg bg-slate-200 dark:bg-slate-900"
      data-testid="desk-computer-3d"
    >
      {/* Изолированный WebGL-контейнер (без backdrop-filter поверх canvas) */}
      <div
        ref={mountRef}
        className="w-full h-[270px] sm:h-[330px] cursor-grab active:cursor-grabbing"
      />

      {webglUnavailable && (
        <div className="absolute inset-0 flex items-center justify-center p-6 bg-slate-100 dark:bg-slate-900 text-xs text-slate-600 dark:text-slate-300">
          {uiLanguage === 'ru'
            ? '3D-компьютер недоступен: WebGL отключён в браузере.'
            : '3D Desk Computer unavailable: WebGL is disabled.'}
        </div>
      )}

      {/* Верхний компактный оверлей (строго без backdrop-blur над WebGL) */}
      <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 text-xs shadow-sm">
          <Monitor className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
          <span className="font-semibold text-slate-900 dark:text-white whitespace-nowrap">
            {uiLanguage === 'ru' ? '3D-Компьютер WORDLY' : 'WORDLY 3D Desk PC'}
          </span>
          <span aria-hidden="true" className="hidden sm:inline text-slate-400">·</span>
          <span className="hidden sm:inline text-slate-600 dark:text-slate-300 whitespace-nowrap">
            {uiLanguage === 'ru' ? 'Кликайте 3D-клавиши или печатайте' : 'Click 3D keys or type'}
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5">
          {(Object.keys(DESK_CAMERAS) as DeskCamPreset[]).map((pId) => {
            const cfg = DESK_CAMERAS[pId];
            const active = camPreset === pId;
            return (
              <button
                key={pId}
                type="button"
                onClick={() => handleSelectCamera(pId)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900 dark:bg-sky-500 dark:text-slate-950 dark:border-sky-500'
                    : 'bg-white/95 dark:bg-slate-900/95 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {uiLanguage === 'ru' ? cfg.labelRu : cfg.labelEn}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => handleSelectCamera('desk')}
            aria-label={uiLanguage === 'ru' ? 'Сбросить камеру' : 'Reset desk camera'}
            className="p-1.5 rounded-lg bg-white/95 dark:bg-slate-900/95 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:text-slate-950 dark:hover:text-white"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={onOpenFullStudio}
            className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-600 text-white text-xs font-semibold hover:bg-sky-700 transition-colors whitespace-nowrap"
          >
            <Box className="w-3.5 h-3.5" />
            <span>{uiLanguage === 'ru' ? 'На весь экран' : 'Full Studio'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
