import { t } from './i18n.js';
// Original dependency-free binary helpers. MIT.
const encoder = new TextEncoder();
const crcTable = Uint32Array.from({ length: 256 }, (_, value) => {
  for (let bit = 0; bit < 8; bit++) value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  return value >>> 0;
});

export function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) crc = crcTable[(crc ^ byte) & 255] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

export function concatBytes(parts) {
  const result = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let offset = 0;
  for (const part of parts) { result.set(part, offset); offset += part.length; }
  return result;
}

function pngChunk(type, body) {
  const name = encoder.encode(type), chunk = new Uint8Array(12 + body.length);
  const view = new DataView(chunk.buffer);
  view.setUint32(0, body.length);
  chunk.set(name, 4); chunk.set(body, 8);
  view.setUint32(8 + body.length, crc32(chunk.subarray(4, 8 + body.length)));
  return chunk;
}

export function withPngDpi(input, dpi = 1200) {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
  const signature = [137, 80, 78, 71, 13, 10, 26, 10];
  if (!signature.every((value, i) => bytes[i] === value)) throw new Error(t('Ungültige PNG-Datei.'));
  const body = new Uint8Array(9), bodyView = new DataView(body.buffer);
  const perMeter = Math.round(dpi / 0.0254);
  bodyView.setUint32(0, perMeter); bodyView.setUint32(4, perMeter); body[8] = 1;
  const parts = [bytes.subarray(0, 8)];
  let offset = 8, inserted = false, ended = false;
  while (offset + 12 <= bytes.length) {
    const length = new DataView(bytes.buffer, bytes.byteOffset + offset, 4).getUint32(0);
    if (offset + length + 12 > bytes.length) throw new Error(t('Unvollständige PNG-Datei.'));
    const type = String.fromCharCode(...bytes.subarray(offset + 4, offset + 8));
    if (type !== 'pHYs') parts.push(bytes.subarray(offset, offset + length + 12));
    if (type === 'IHDR') { parts.push(pngChunk('pHYs', body)); inserted = true; }
    offset += length + 12;
    if (type === 'IEND') { ended = true; break; }
  }
  if (!inserted || !ended || offset !== bytes.length) throw new Error(t('PNG-Struktur konnte nicht geprüft werden.'));
  return concatBytes(parts);
}

export async function makeZip(files) {
  const local = [], central = [];
  let offset = 0;
  const seen = new Set();
  for (const file of files) {
    if (typeof file.name !== 'string' || /[\\\u0000]/.test(file.name) || file.name.startsWith('/') || file.name.split('/').includes('..')) {
      throw new Error(t('Ungültiger Archiv-Dateiname.'));
    }
    const identity = file.name.normalize('NFC').toLowerCase();
    if (seen.has(identity)) throw new Error(t('Doppelter Archiv-Dateiname.'));
    seen.add(identity);
    const name = encoder.encode(file.name);
    const data = typeof file.data === 'string' ? encoder.encode(file.data)
      : file.data instanceof Blob ? new Uint8Array(await file.data.arrayBuffer())
      : file.data instanceof Uint8Array ? file.data : new Uint8Array(file.data);
    if (data.length > 0xffffffff || offset > 0xffffffff || name.length > 65535) throw new Error(t('Archiv ist zu groß.'));
    const crc = crc32(data), header = new Uint8Array(30), view = new DataView(header.buffer);
    view.setUint32(0, 0x04034b50, true); view.setUint16(4, 20, true);
    view.setUint16(6, 0x0800, true); // UTF-8 filenames; STORE, no dependency.
    view.setUint16(12, 0x5021, true); // 2020-01-01, stable archive timestamps.
    view.setUint32(14, crc, true); view.setUint32(18, data.length, true); view.setUint32(22, data.length, true);
    view.setUint16(26, name.length, true);
    local.push(header, name, data);
    const directory = new Uint8Array(46), dir = new DataView(directory.buffer);
    dir.setUint32(0, 0x02014b50, true); dir.setUint16(4, 20, true); dir.setUint16(6, 20, true);
    dir.setUint16(8, 0x0800, true); dir.setUint16(14, 0x5021, true);
    dir.setUint32(16, crc, true); dir.setUint32(20, data.length, true); dir.setUint32(24, data.length, true);
    dir.setUint16(28, name.length, true); dir.setUint32(42, offset, true);
    central.push(directory, name);
    offset += header.length + name.length + data.length;
  }
  if (files.length > 65535) throw new Error(t('Zu viele Archiv-Dateien.'));
  const centralSize = central.reduce((sum, part) => sum + part.length, 0);
  const end = new Uint8Array(22), view = new DataView(end.buffer);
  view.setUint32(0, 0x06054b50, true); view.setUint16(8, files.length, true); view.setUint16(10, files.length, true);
  view.setUint32(12, centralSize, true); view.setUint32(16, offset, true);
  return new Blob([...local, ...central, end], { type: 'application/zip' });
}

export function safeFilename(value) {
  return String(value).normalize('NFKD').replace(/\p{Mark}/gu, '')
    .replace(/[^\p{Letter}\p{Number}_-]+/gu, '_').replace(/^_+|_+$/g, '').slice(0, 72) || 'ohne-name';
}

export function dataUrlBytes(dataUrl) {
  const base64 = dataUrl.slice(dataUrl.indexOf(',') + 1);
  const decoded = atob(base64), result = new Uint8Array(decoded.length);
  for (let i = 0; i < decoded.length; i++) result[i] = decoded.charCodeAt(i);
  return result;
}

export function bytesBase64(bytes) {
  const chunks = [];
  for (let i = 0; i < bytes.length; i += 32768) chunks.push(String.fromCharCode(...bytes.subarray(i, i + 32768)));
  return btoa(chunks.join(''));
}
