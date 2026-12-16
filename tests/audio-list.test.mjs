import test from "node:test"; import assert from "node:assert/strict";
import { audioList } from "../tools/audio-list.mjs";

test("作るべき音声の一覧：キー・文・声・速さ・ファイル名（TTS は呼ばない）", () => {
  const rows = audioList();
  assert.ok(rows.length > 0);
  const keys = new Set();
  for (const r of rows) {
    assert.deepEqual(Object.keys(r), ["key", "text", "voice", "speed", "file"]);
    assert.ok(!keys.has(r.key), "キーの重なり " + r.key); keys.add(r.key);
    assert.match(r.voice, /^(f|m|f2|m2)$/);
    assert.match(r.file, /^audio\/[a-z0-9]+\/[a-z0-9]+-(f|m|f2|m2)-(s|m|n)-[0-9a-f]{8}\.mp3$/, r.file);
  }
  const light = rows.find(r => r.key === "s:light:f:n");
  assert.equal(light.text, "light");
  // 音声変化の日は、3つの速さを別々に作る
  assert.ok(rows.some(r => r.key === "s:check it out:m:s"));
  assert.ok(rows.some(r => r.key === "s:check it out:m:m"));
  // 同じ文・声でも、作る道具が変われば名前が変わる（上書きしない）
  const other = audioList({ tool: "other-tts" }).find(r => r.key === "s:light:f:n");
  assert.notEqual(other.file, light.file);
});
