// 試しの音（ピー音）の WAV を作る。TTS は使わない（自分で計算した正弦波）
// 16kHz・モノラル・16bit、0.8秒、660Hz、前後 30ms のフェード
// 使い方：node tools/make-tone.mjs → audio/test-tone-1.wav
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const RATE = 16000, SEC = 0.8, HZ = 660, FADE = 0.03, AMP = 0.5;
const n = Math.round(RATE * SEC);
const buf = Buffer.alloc(44 + n * 2);
buf.write("RIFF", 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write("WAVE", 8);
buf.write("fmt ", 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
buf.writeUInt32LE(RATE, 24); buf.writeUInt32LE(RATE * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
buf.write("data", 36); buf.writeUInt32LE(n * 2, 40);
for (let i = 0; i < n; i++) {
  const t = i / RATE;
  const env = Math.min(1, t / FADE, (SEC - t) / FADE);
  buf.writeInt16LE(Math.round(Math.sin(2 * Math.PI * HZ * t) * env * AMP * 32767), 44 + i * 2);
}
mkdirSync(join(ROOT, "audio"), { recursive: true });
writeFileSync(join(ROOT, "audio/test-tone-1.wav"), buf);
console.log(`audio/test-tone-1.wav（${buf.length} バイト）`);
