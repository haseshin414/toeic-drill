import test from "node:test"; import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { join } from "node:path";
import { ROOT } from "./helpers/load.mjs";

test("確認用サーバがアプリのファイルを正しい種類で配り、フォルダの外は出さない", async () => {
  const p = spawn(process.execPath, [join(ROOT, "tools/serve.mjs")], { env: { ...process.env, PORT: "0" } });
  try {
    const url = await new Promise((ok, ng) => { p.stdout.on("data", d => ok(String(d).trim())); p.on("error", ng); });
    const r = await fetch(url + "/");
    assert.equal(r.status, 200);
    assert.match(r.headers.get("content-type"), /text\/html/);
    assert.match(await r.text(), /TOEICすき間ドリル/);
    const j = await fetch(url + "/app.js");
    assert.match(j.headers.get("content-type"), /javascript/);
    const out = await fetch(url + "/..%2f..%2fetc/passwd");
    assert.notEqual(out.status, 200);
  } finally { p.kill(); }
});
