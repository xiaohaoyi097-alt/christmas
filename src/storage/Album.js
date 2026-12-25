import { THEMES } from '../config/themes.js';

const maxBytes = 20 * 1024 * 1024;
const prefix = '#album=';
const pattern = /^#album=([a-f0-9]{32})\.([a-f0-9]{64})$/;
const hex = bytes => Array.from(bytes, v => v.toString(16).padStart(2, '0')).join('');
const unhex = str => Uint8Array.from(str.match(/../g), v => parseInt(v, 16));
const unavailable = '当前浏览器不支持相册加密，请使用新版浏览器并通过 HTTPS 打开。';

export function parseAlbum(hash) {
  if (!hash.startsWith(prefix)) return null;
  const match = hash.match(pattern);
  if (!match) throw new Error('专属链接不完整，请重新复制包含 #album= 在内的完整链接。');
  return { id: match[1], secret: match[2] };
}

function validate({ photos, themeId }) {
  if (!Object.hasOwn(THEMES, themeId) || !Array.isArray(photos) || !photos.length ||
      photos.length > 25 || photos.some(s => typeof s !== 'string' ||
      !/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]*={0,2}$/.test(s))) {
    throw new Error('请先添加 1 至 25 张可用照片。');
  }
}

async function fileId(bytes) {
  return hex(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)).subarray(0, 16));
}

export const siteRoot = 'https://xiaohaoyi097-alt.github.io/christmas/';

function messageFields(message) {
  if (!message) return {};
  const { greeting, blessing } = message;
  const { to, lines, sender = '', fireworkText = '' } = blessing || {};
  if (!Array.isArray(lines) || lines.length > 250 ||
      ![greeting, to, sender, fireworkText, ...lines].every(v => typeof v === 'string') ||
      [greeting, to, sender, fireworkText, ...lines].join('').length > 4000) {
    throw new Error('请检查标题和祝福文字的长度。');
  }
  return { message: { greeting, blessing: { to, lines, sender, fireworkText } } };
}

export async function sealAlbum({ photos, themeId, message }) {
  if (!globalThis.crypto?.subtle) throw new Error(unavailable);
  validate({ photos, themeId });
  const raw = new TextEncoder().encode(JSON.stringify({ photos, themeId, ...messageFields(message) }));
  if (raw.length + 28 > maxBytes) throw new Error('相册超过 20 MB，请减少照片数量后重试。');
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt']);
  const body = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, raw);
  const bytes = new Uint8Array(12 + body.byteLength);
  bytes.set(iv);
  bytes.set(new Uint8Array(body), 12);
  const id = await fileId(bytes);
  const secret = hex(new Uint8Array(await crypto.subtle.exportKey('raw', key)));
  return { bytes, id, hash: prefix + id + '.' + secret };
}

export async function unsealAlbum(bytes, hash) {
  if (!globalThis.crypto?.subtle) throw new Error(unavailable);
  const { id, secret } = parseAlbum(hash);
  if (bytes.length > maxBytes || bytes.length < 28 || await fileId(bytes) !== id) {
    throw new Error('加密包不匹配，请确认已上传对应的文件。');
  }
  const key = await crypto.subtle.importKey('raw', unhex(secret), 'AES-GCM', false, ['decrypt']);
  let raw;
  try {
    raw = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.subarray(0, 12) }, key, bytes.subarray(12));
  } catch {
    throw new Error('无法解密照片，请核对完整专属链接。');
  }
  const album = JSON.parse(new TextDecoder().decode(raw));
  validate(album);
  return {
    themeId: album.themeId,
    ...messageFields(album.message),
    photos: album.photos.map((url, i) => ({ id: 'album-' + i, url })),
  };
}

export async function loadAlbum(hash, root) {
  const album = parseAlbum(hash);
  if (!album) return null;
  const response = await fetch(new URL('albums/' + album.id + '.bin', root || location.href), {
    cache: 'no-store', referrerPolicy: 'no-referrer', credentials: 'omit',
    signal: AbortSignal.timeout(45000)
  }).catch(() => { throw new Error('相册加载失败，请检查网络后重试。'); });
  if (!response.ok) throw new Error('暂时找不到相册。刚上传时请稍等一两分钟，再刷新页面。');
  if (Number(response.headers.get('content-length')) > maxBytes) throw new Error('相册文件过大。');
  return unsealAlbum(new Uint8Array(await response.arrayBuffer()), hash);
}
