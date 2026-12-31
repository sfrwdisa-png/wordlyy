import * as THREE from 'three';

// Процедурная генерация текстур для 3D-клавиатуры WORDLY (без внешних файлов и 404).

/**
 * Создаёт карту шероховатости/микрорельефа для анодированного алюминия.
 */
export function createBrushedMetalTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y++) {
    const shade = 112 + Math.floor(Math.sin(y * 0.7) * 14 + (y % 3) * 8);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(0, y, 256, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Создаёт процедурную текстуру печатной платы (PCB) с золотыми дорожками и маркировкой WORDLY.
 */
export function createPcbTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Матовая тёмно-зелёная/графитовая маска PCB
  ctx.fillStyle = '#0f2922';
  ctx.fillRect(0, 0, 1024, 512);

  // Медные/золотые трассы
  ctx.strokeStyle = '#d4a64a';
  ctx.lineWidth = 2.5;
  for (let r = 0; r < 5; r++) {
    const y = 76 + r * 88;
    ctx.beginPath();
    ctx.moveTo(40, y);
    ctx.lineTo(984, y);
    ctx.stroke();

    for (let c = 0; c < 14; c++) {
      const x = 64 + c * 68;
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, Math.PI * 2);
      ctx.fillStyle = '#e6c16c';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#0b1c17';
      ctx.fill();
    }
  }

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 22px monospace';
  ctx.fillText('WORDLY-65 REV.1 // HOT-SWAP PCB', 48, 36);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Создаёт чёткую гравировку легенды клавиши (EN / RU).
 */
export function createKeyLegendTexture(
  primary: string,
  secondary: string | undefined,
  bgHex: string,
  fgHex: string,
  maxAnisotropy: number,
  widthU = 1
): THREE.CanvasTexture {
  const aspectScale = Math.max(1, Math.min(widthU, 4.5));
  const w = Math.round(128 * aspectScale);
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, w, h);

  // Тонкая внутренняя фаска
  ctx.strokeStyle = 'rgba(100,116,139,0.22)';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, w - 16, h - 16);

  ctx.fillStyle = fgHex;
  ctx.textBaseline = 'middle';
  ctx.textAlign = secondary ? 'left' : 'center';

  const isLong = primary.length > 2;
  ctx.font = isLong
    ? '600 24px "Plus Jakarta Sans", sans-serif'
    : '700 42px "Plus Jakarta Sans", sans-serif';

  if (secondary) {
    ctx.fillText(primary.toUpperCase(), 22, 46);
    ctx.globalAlpha = 0.72;
    ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(secondary.toUpperCase(), w - 22, 88);
    ctx.globalAlpha = 1;
  } else {
    ctx.fillText(primary.toUpperCase(), w / 2, 64);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Создаёт мягкую радиальную контактную тень под корпусом клавиатуры.
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(256, 128, 30, 256, 128, 240);
  grad.addColorStop(0, 'rgba(2, 6, 23, 0.52)');
  grad.addColorStop(0.6, 'rgba(2, 6, 23, 0.22)');
  grad.addColorStop(1, 'rgba(2, 6, 23, 0.0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
