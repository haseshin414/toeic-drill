// 作るべき音声（MP3）の一覧を出す。TTS は呼ばない（規約の確認が済むまで MP3 は作らない）
// 1行＝「キー・文・声・速さ・ファイル名」（タブ区切り）。ファイル名は
//   audio/<種類>/<文を英数字だけにしたもの>-<声>-<速さ>-<文と声と道具の名前のハッシュ8桁>.mp3
// 道具（TTS）が変われば名前も変わるので、古い音声を上書きしない
// 使い方：node tools/audio-list.mjs [道具の名前]  （manifest に既にあるキーは「済」と出す）
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { loadApp } from "../tests/helpers/load.mjs";

const slug = t => t.toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 40) || "x";
const hash = s => createHash("sha256").update(s).digest("hex").slice(0, 8);

export function audioList({ tool = "undecided" } = {}) {
  const a = loadApp();
  const rows = [], seen = new Set();
  const add = (dir, key, text, voice, speed) => {
    if (seen.has(key)) return; seen.add(key);
    rows.push({ key, text, voice, speed, file: `audio/${dir}/${slug(text)}-${voice}-${speed}-${hash(text + "|" + voice + "|" + speed + "|" + tool)}.mp3` });
  };
  // 耳の基礎：組の語を女性・男性で（音声変化の日は ゆっくり・少し速く・自然 を別々に）、単語は女性・自然
  for (const d of a.get("SDAYS")) {
    for (const key of a.get(`earClips(SDAYS.find(x=>x.g===${JSON.stringify(d.g)}))`)) {
      const [, text, voice, speed] = key.match(/^s:(.*):(f|m):(s|m|n)$/);
      add("s", key, text, voice, speed);
    }
  }
  // あとの単位（Part 3・4、Part 2）の音は、アプリ側の audioClips() があればそれを足す
  const more = a.get(`typeof audioClips==="function"?audioClips():[]`);
  for (const c of more) add(c.dir, c.key, c.text, c.voice, c.speed || "n");
  return rows;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const tool = process.argv[2] || "undecided";
  const a = loadApp();
  const have = a.get("AUDIO");
  const rows = audioList({ tool });
  for (const r of rows) console.log([r.key, r.text, r.voice, r.speed, r.file, have[r.key] ? "済" : ""].join("\t"));
  console.error(`全 ${rows.length} 件（manifest にあるもの ${rows.filter(r => have[r.key]).length} 件）`);
}
