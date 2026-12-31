import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { ArrowLeft, ChevronDown, ChevronUp, Layers, Monitor, RotateCcw } from 'lucide-react';
import { KEYBOARD_THEMES } from '../../core/keyboardLayouts';
import { getOfflineSuggestions } from '../../core/offlineEngine';
import type {
  DictionaryEntry,
  InputLanguage,
  KeyboardSettings,
  KeyboardThemeId,
  SavedPhrase,
  ThemeMode,
  UiLanguage,
} from '../../core/types';
import { createKeyboardAssembly, type KeyboardAssembly } from './keyboardModel';
import {
  createDesktopComputerAssembly,
  type DesktopComputerAssembly,
} from './monitorModel';

interface Keyboard3DStudioProps {
  uiLanguage: UiLanguage;
  inputLanguage: InputLanguage;
  themeMode: ThemeMode;
  keyboardTheme: KeyboardThemeId;
  editorText: string;
  dictionary: DictionaryEntry[];
  phrases: SavedPhrase[];
  keyboardSettings: KeyboardSettings;
  onChangeEditorText: (val: string) => void;
  onSelectTheme: (id: KeyboardThemeId) => void;
  onChangeInputLanguage: (lang: InputLanguage) => void;
  onExit: () => void;
}

type CameraPresetId = 'hero' | 'desk' | 'screen' | 'top' | 'encoder';

const CAMERA_PRESETS: Record<
  CameraPresetId,
  { pos: [number, number, number]; target: [number, number, number]; labelEn: string; labelRu: string }
> = {
  hero: { pos: [5.6, 5.8, 13.6], target: [0.35, 2.1, -2.2], labelEn: 'Desk 3/4', labelRu: 'Стол 3/4' },
  desk: { pos: [0.0, 4.3, 7.2], target: [0.0, 3.1, -4.8], labelEn: 'Monitor', labelRu: 'Монитор' },
  screen: { pos: [0.0, 3.85, 3.2], target: [0.0, 3.7, -5.4], labelEn: 'Screen Close', labelRu: 'Экран' },
  top: { pos: [0.0, 11.2, 2.2], target: [0, 0.6, 0], labelEn: 'Keyboard Top', labelRu: 'Клавиши' },
  encoder: { pos: [7.2, 3.6, 2.4], target: [3.6, 0.9, -1.2], labelEn: 'Layers', labelRu: 'Слои' },
};

const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();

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

export const Keyboard3DStudio: React.FC<Keyboard3DStudioProps> = ({
  uiLanguage,
  inputLanguage,
  themeMode,
  keyboardTheme,
  editorText,
  dictionary,
  phrases,
  keyboardSettings,
  onChangeEditorText,
  onSelectTheme,
  onChangeInputLanguage,
  onExit,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [explodeFactor, setExplodeFactor] = useState(0);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('hero');
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [showComputer, setShowComputer] = useState(true);
  const [lastClickedKey, setLastClickedKey] = useState<string | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);

  const editorTextRef = useRef(editorText);
  editorTextRef.current = editorText;
  const onChangeEditorTextRef = useRef(onChangeEditorText);
  onChangeEditorTextRef.current = onChangeEditorText;
  const inputLanguageRef = useRef(inputLanguage);
  inputLanguageRef.current = inputLanguage;
  const onChangeInputLanguageRef = useRef(onChangeInputLanguage);
  onChangeInputLanguageRef.current = onChangeInputLanguage;

  const suggestions = useMemo(
    () =>
      getOfflineSuggestions({
        textBeforeCursor: editorText,
        inputLanguage,
        dictionary,
        phrases,
        settings: keyboardSettings,
      }),
    [editorText, inputLanguage, dictionary, phrases, keyboardSettings]
  );

  const explodeRef = useRef(0);
  const cameraGoalRef = useRef<{
    active: boolean;
    pos: THREE.Vector3;
    target: THREE.Vector3;
  }>({
    active: false,
    pos: new THREE.Vector3(...CAMERA_PRESETS.hero.pos),
    target: new THREE.Vector3(...CAMERA_PRESETS.hero.target),
  });

  const assemblyRef = useRef<KeyboardAssembly | null>(null);
  const computerRef = useRef<DesktopComputerAssembly | null>(null);
  const requestRenderRef = useRef<() => void>(() => {});
  const isSoftwareGlRef = useRef(false);
  const sceneRefs = useRef<{
    scene?: THREE.Scene;
    deskMat?: THREE.MeshStandardMaterial;
  }>({});

  // Инициализация WebGL сцены один раз при монтировании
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
      setWebglError(
        uiLanguage === 'ru'
          ? 'WebGL недоступен в этом браузере.'
          : 'WebGL is unavailable in this browser context.'
      );
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.94;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const bgHex = themeMode === 'dark' ? 0x0b1120 : 0xdbe4ef;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.016);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 120);
    camera.position.set(...CAMERA_PRESETS.hero.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.hero.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 4.2;
    controls.maxDistance = 24;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.update();

    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x334155, 0.56);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e6, 1.1);
    keyLight.position.set(8, 13, 8);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 32;
    keyLight.shadow.camera.left = -12;
    keyLight.shadow.camera.right = 12;
    keyLight.shadow.camera.top = 10;
    keyLight.shadow.camera.bottom = -10;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.85);
    rimLight.position.set(-9, 6, -8);
    scene.add(rimLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softbox = new THREE.RectAreaLight(0xffffff, 2.2, 10, 3.5);
      softbox.position.set(0, 8.5, 2.5);
      softbox.lookAt(0, 1.2, -1);
      scene.add(softbox);
    }

    const deskGeo = new THREE.CircleGeometry(42, 48);
    const deskMat = new THREE.MeshStandardMaterial({
      color: themeMode === 'dark' ? 0x111827 : 0xd1dbe8,
      roughness: 0.78,
      metalness: 0.06,
    });
    const deskMesh = new THREE.Mesh(deskGeo, deskMat);
    deskMesh.rotation.x = -Math.PI / 2;
    deskMesh.receiveShadow = !isSoftwareGl;
    scene.add(deskMesh);

    sceneRefs.current = { scene, deskMat };

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const assembly = createKeyboardAssembly(
      maxAnisotropy,
      keyboardTheme,
      inputLanguage,
      isSoftwareGl
    );
    assembly.root.position.set(0, 0.06, 0);
    assemblyRef.current = assembly;
    scene.add(assembly.root);

    const computer = createDesktopComputerAssembly(
      maxAnisotropy,
      keyboardTheme,
      themeMode,
      isSoftwareGl
    );
    computerRef.current = computer;
    scene.add(computer.root);

    computer.updateScreen({
      text: editorTextRef.current,
      inputLanguage: inputLanguageRef.current,
      themeMode,
      keyboardTheme,
      suggestions,
      sensitiveMode: false,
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

        let needsMoreFrames = false;

        if (cameraGoalRef.current.active) {
          _targetPos.copy(cameraGoalRef.current.pos);
          _targetLook.copy(cameraGoalRef.current.target);
          const alpha = 1 - Math.exp(-7 * dt);
          camera.position.lerp(_targetPos, alpha);
          controls.target.lerp(_targetLook, alpha);
          if (
            camera.position.distanceTo(_targetPos) < 0.03 &&
            controls.target.distanceTo(_targetLook) < 0.03
          ) {
            camera.position.copy(_targetPos);
            controls.target.copy(_targetLook);
            cameraGoalRef.current.active = false;
          } else {
            needsMoreFrames = true;
          }
        }

        const controlsChanged = controls.update();
        if (controlsChanged && controls.enableDamping) {
          needsMoreFrames = true;
        }

        if (assembly.updateExplodeAndKeys(explodeRef.current, dt)) {
          needsMoreFrames = true;
        }

        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty || needsMoreFrames) {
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

    // Raycasting клика по 3D-клавишам -> печатаем прямо на 3D-экран
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const onPointerDown = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(assembly.clickableMeshes, false);
      if (hits.length > 0) {
        const hitObj = hits[0].object;
        const keyId = String(hitObj.userData.keyId || '');
        const keyLabel = String(hitObj.userData.keyLabel || keyId);
        if (keyId) {
          assembly.triggerKeyPress(keyId);
          setLastClickedKey(keyLabel);

          if (keyId === 'backspace') {
            onChangeEditorTextRef.current(editorTextRef.current.slice(0, -1));
          } else if (keyId === 'enter') {
            onChangeEditorTextRef.current(editorTextRef.current + '\n');
          } else if (keyId === 'space') {
            onChangeEditorTextRef.current(editorTextRef.current + ' ');
          } else if (keyId === 'caps') {
            const cycle: InputLanguage[] = ['en', 'ru', 'tg'];
            const nextLang = cycle[(cycle.indexOf(inputLanguageRef.current) + 1) % cycle.length];
            onChangeInputLanguageRef.current(nextLang);
          } else if (keyLabel.length === 1) {
            onChangeEditorTextRef.current(editorTextRef.current + keyLabel.toLowerCase());
          }
          requestRender();
        }
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);

    // Живая печать с физической клавиатуры (если фокус не в инпуте)
    const onWindowKeyDown = (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName;
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') {
        const mapped = e.key === ' ' ? 'space' : e.key.toLowerCase();
        assembly.triggerKeyPress(mapped);
        requestRender();
        return;
      }

      if (e.key.toLowerCase() === 'h' && !e.metaKey && !e.ctrlKey && e.altKey) {
        setDockCollapsed((prev) => !prev);
        return;
      }

      const mapped = e.key === ' ' ? 'space' : e.key.toLowerCase();
      assembly.triggerKeyPress(mapped);
      setLastClickedKey(e.key === ' ' ? 'SPACE' : e.key.toUpperCase());

      if (e.key === 'Backspace') {
        onChangeEditorTextRef.current(editorTextRef.current.slice(0, -1));
      } else if (e.key === 'Enter') {
        onChangeEditorTextRef.current(editorTextRef.current + '\n');
      } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
        onChangeEditorTextRef.current(editorTextRef.current + e.key);
      }
      requestRender();
    };
    window.addEventListener('keydown', onWindowKeyDown);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', onResize);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError('WebGL context lost. Reload or return to Workspace.');
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onWindowKeyDown);
      controls.removeEventListener('start', onControlsStart);
      controls.removeEventListener('change', onControlsChange);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      controls.dispose();
      assembly.dispose();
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

  // Обновление темы/раскладки без пересоздания WebGL
  useEffect(() => {
    assemblyRef.current?.applyTheme(
      keyboardTheme,
      inputLanguage,
      isSoftwareGlRef.current
    );
    computerRef.current?.applyTheme(
      keyboardTheme,
      themeMode,
      isSoftwareGlRef.current
    );
    requestRenderRef.current();
  }, [keyboardTheme, inputLanguage, themeMode]);

  // Обновление живого экрана 3D-компьютера в 3D-студии
  useEffect(() => {
    if (computerRef.current) {
      computerRef.current.root.visible = showComputer;
      computerRef.current.updateScreen({
        text: editorText,
        inputLanguage,
        themeMode,
        keyboardTheme,
        suggestions,
        sensitiveMode: false,
        lastKey: lastClickedKey,
      });
    }
    requestRenderRef.current();
  }, [editorText, inputLanguage, themeMode, keyboardTheme, suggestions, lastClickedKey, showComputer]);

  // Синхронизация фона/тумана с Light/Dark темой
  useEffect(() => {
    const { scene, deskMat } = sceneRefs.current;
    if (!scene || !deskMat) return;
    const bgHex = themeMode === 'dark' ? 0x0b1120 : 0xdbe4ef;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.016);
    deskMat.color.setHex(themeMode === 'dark' ? 0x111827 : 0xd1dbe8);
    requestRenderRef.current();
  }, [themeMode]);

  const handleExplodeChange = (val: number) => {
    setExplodeFactor(val);
    explodeRef.current = val;
    requestRenderRef.current();
  };

  const handleCameraPreset = (preset: CameraPresetId) => {
    setCameraPreset(preset);
    const p = CAMERA_PRESETS[preset];
    cameraGoalRef.current = {
      active: true,
      pos: new THREE.Vector3(...p.pos),
      target: new THREE.Vector3(...p.target),
    };
    requestRenderRef.current();
  };

  const activeTheme = KEYBOARD_THEMES[keyboardTheme];

  return (
    <div
      className="fixed inset-0 z-40 overflow-hidden bg-slate-100 dark:bg-slate-950 select-none"
      data-testid="studio-3d-viewport"
    >
      {/* Изолированный контейнер для WebGL canvas */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {webglError && (
        <div className="absolute inset-0 flex items-center justify-center p-6 bg-slate-100/95 dark:bg-slate-950/95">
          <div className="max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-center">
            <h2 className="text-lg font-semibold mb-2">3D Studio Fallback</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">{webglError}</p>
            <button
              type="button"
              onClick={onExit}
              className="px-4 py-2 rounded-lg bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950 text-sm font-medium"
            >
              {uiLanguage === 'ru' ? 'Вернуться в студию' : 'Back to Workspace'}
            </button>
          </div>
        </div>
      )}

      {/* Компактный верхний бейдж слева + кнопка видимости 3D-компьютера (без backdrop-filter над WebGL) */}
      <div className="fixed top-4 left-4 right-4 z-10 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
        <div className="flex items-center gap-3 pointer-events-auto">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium bg-white/95 dark:bg-slate-900/95 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 shadow-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="whitespace-nowrap">
              {uiLanguage === 'ru' ? 'Назад' : 'Workspace'}
            </span>
          </button>

          <div className="hidden sm:flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-white/94 dark:bg-slate-900/94 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 shadow-sm">
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              WORDLY 3D Studio
            </span>
            <span aria-hidden="true">·</span>
            <span>{uiLanguage === 'ru' ? activeTheme.nameRu : activeTheme.nameEn}</span>
            {lastClickedKey && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-sky-600 dark:text-sky-400">
                  {lastClickedKey}
                </span>
              </>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowComputer((v) => !v)}
          className={`pointer-events-auto inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border shadow-sm transition-colors ${
            showComputer
              ? 'bg-slate-900 text-white border-slate-900 dark:bg-sky-500 dark:text-slate-950 dark:border-sky-500'
              : 'bg-white/95 dark:bg-slate-900/95 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800'
          }`}
        >
          <Monitor className="w-3.5 h-3.5" />
          <span className="whitespace-nowrap">
            {uiLanguage === 'ru'
              ? showComputer
                ? '3D-Компьютер: Вкл'
                : 'Только клавиатура'
              : showComputer
              ? 'Desk Computer: On'
              : 'Keyboard Only'}
          </span>
        </button>
      </div>

      {/* Сворачиваемый нижний док управления (без backdrop-filter над WebGL) */}
      <div
        className="fixed z-20 transition-transform duration-200 ease-out"
        style={{
          bottom: '16px',
          left: '50%',
          width: 'min(980px, 94vw)',
          transform: dockCollapsed
            ? 'translate(-50%, calc(100% - 34px))'
            : 'translate(-50%, 0)',
        }}
      >
        <div className="flex justify-center mb-2">
          <button
            type="button"
            onClick={() => setDockCollapsed((v) => !v)}
            style={{
              transform: dockCollapsed ? 'translateY(-48px)' : 'none',
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium bg-white/95 dark:bg-slate-900/95 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 shadow-sm hover:text-slate-950 dark:hover:text-white transition-all"
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span>{uiLanguage === 'ru' ? 'Показать панель' : 'Show Controls'}</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span>{uiLanguage === 'ru' ? 'Скрыть панель' : 'Hide Controls'}</span>
              </>
            )}
          </button>
        </div>

        <div className="rounded-2xl bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 shadow-xl px-4 py-3 space-y-2.5">
          {/* Живая строка ввода для печати прямо на экран 3D-монитора */}
          <div className="flex items-center gap-2">
            <label htmlFor="studio-live-input" className="sr-only">
              Type onto 3D monitor
            </label>
            <input
              id="studio-live-input"
              type="text"
              value={editorText}
              onChange={(e) => onChangeEditorText(e.target.value)}
              placeholder={
                uiLanguage === 'ru'
                  ? 'Печатайте здесь или кликайте 3D-клавиши — текст появится на экране компьютера...'
                  : 'Type here or click 3D keys — live text appears on the 3D monitor...'
              }
              className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
            {editorText && (
              <button
                type="button"
                onClick={() => onChangeEditorText('')}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                {uiLanguage === 'ru' ? 'Очистить' : 'Clear'}
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Слайдер разборки слоёв */}
            <div className="flex items-center gap-2 min-w-[165px]">
              <Layers className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
              <label htmlFor="explode-range" className="text-xs font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
                {uiLanguage === 'ru' ? 'Разборка' : 'Explode'}
              </label>
              <input
                id="explode-range"
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={explodeFactor}
                onChange={(e) => handleExplodeChange(Number(e.target.value))}
                className="w-20 accent-sky-600 cursor-pointer"
              />
              <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 w-9">
                {Math.round(explodeFactor * 100)}%
              </span>
            </div>

            {/* Выбор материала/темы */}
            <div className="flex items-center gap-1.5" role="group" aria-label="Keyboard Finish">
              {(Object.keys(KEYBOARD_THEMES) as KeyboardThemeId[]).map((tId) => {
                const t = KEYBOARD_THEMES[tId];
                const active = keyboardTheme === tId;
                return (
                  <button
                    key={tId}
                    type="button"
                    onClick={() => onSelectTheme(tId)}
                    title={uiLanguage === 'ru' ? t.nameRu : t.nameEn}
                    aria-label={uiLanguage === 'ru' ? t.nameRu : t.nameEn}
                    className={`w-7 h-7 rounded-lg border transition-transform ${
                      active
                        ? 'ring-2 ring-sky-500 ring-offset-1 dark:ring-offset-slate-900 scale-105 border-slate-900 dark:border-white'
                        : 'border-slate-300 dark:border-slate-700 hover:scale-105'
                    }`}
                    style={{
                      background: `linear-gradient(135deg, ${t.chassisHex} 50%, ${t.accentHex} 50%)`,
                    }}
                  />
                );
              })}
            </div>

            {/* Раскладка клавиш EN / RU / TG */}
            <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800">
              {(['en', 'ru', 'tg'] as InputLanguage[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => onChangeInputLanguage(lang)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                    inputLanguage === lang
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {lang.toUpperCase()}
                </button>
              ))}
            </div>

            {/* Пресеты камеры */}
            <div className="flex items-center gap-1 flex-wrap">
              {(Object.keys(CAMERA_PRESETS) as CameraPresetId[]).map((id) => {
                const p = CAMERA_PRESETS[id];
                const active = cameraPreset === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleCameraPreset(id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {uiLanguage === 'ru' ? p.labelRu : p.labelEn}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  handleExplodeChange(0);
                  handleCameraPreset('hero');
                }}
                aria-label={uiLanguage === 'ru' ? 'Сброс вида' : 'Reset View'}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
