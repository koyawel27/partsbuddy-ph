// Renders final/svg sources to PNG and favicon.ico with headless Microsoft Edge.   Run: node final-png.mjs  (after node final.mjs)
import { spawn } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const svgDir = new URL("./final/svg/", import.meta.url), pngDir = new URL("./final/png/", import.meta.url);
rmSync(pngDir, { recursive: true, force: true });
mkdirSync(pngDir, { recursive: true });

const aspect = (svg) => { const v = svg.match(/viewBox="([^"]+)"/)[1].split(" ").map(Number); return v[2] / v[3]; };
// [source svg, output name, width px]  (height follows the artwork's aspect ratio)
const JOBS = [
  ["icon-dark-square", "icon-dark-1024", 1024],
  ["icon-light-square", "icon-light-1024", 1024],
  ["icon-dark-square", "apple-touch-icon-180", 180],
  ["icon-dark", "icon-192", 192],
  ["icon-dark", "icon-512", 512],
  ["icon-dark-maskable", "maskable-192", 192],
  ["icon-dark-maskable", "maskable-512", 512],
  ["favicon", "favicon-16", 16],
  ["favicon", "favicon-32", 32],
  ["favicon", "favicon-48", 48],
  ["symbol-color", "symbol-color-512", 512],
  ["lockup-horizontal-color", "lockup-horizontal-color-1600w", 1600],
  ["lockup-horizontal-on-dark", "lockup-horizontal-on-dark-1600w", 1600],
  ["lockup-stacked-color", "lockup-stacked-color-1200w", 1200],
];

const port = 9700 + Math.floor(Math.random() * 200);
const edge = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const prof = mkdtempSync(join(tmpdir(), "edge-png-"));
const proc = spawn(edge, ["--headless=new", "--disable-gpu", "--hide-scrollbars", `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws, id = 0;
const pend = new Map();
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, [res, rej]); ws.send(JSON.stringify({ id: i, method, params })); });

// Edge may swap the page target after a navigation, so (re)attach to whichever page is live.
async function connect() {
  try { ws?.close(); } catch {}
  let list;
  for (let i = 0; i < 40; i++) { try { list = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (list.find((t) => t.type === "page")) break; } catch {} await sleep(250); }
  ws = new WebSocket(list.find((t) => t.type === "page").webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { const [res, rej] = pend.get(d.id); pend.delete(d.id); d.error ? rej(new Error(JSON.stringify(d.error))) : res(d.result); } };
  await send("Page.enable");
  await send("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } });
}

try {
  await connect();
  const out = {};
  for (const [src, name, w] of JOBS) {
    const svg = readFileSync(new URL(`${src}.svg`, svgDir), "utf8");
    const h = Math.round(w / aspect(svg));
    const sized = svg.replace("<svg ", `<svg width="${w}" height="${h}" style="display:block" `);
    let shot;
    for (let attempt = 0; attempt < 3 && !shot; attempt++) {
      try {
        await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: false });
        await send("Page.navigate", { url: "data:text/html;charset=utf-8," + encodeURIComponent(`<!doctype html><body style="margin:0;background:transparent">${sized}</body>`) });
        await sleep(450);
        shot = await send("Page.captureScreenshot", { format: "png", clip: { x: 0, y: 0, width: w, height: h, scale: 1 }, fromSurface: true });
      } catch (e) {
        if (attempt === 2) throw e;
        await connect();
      }
    }
    const buf = Buffer.from(shot.data, "base64");
    writeFileSync(new URL(`${name}.png`, pngDir), buf);
    out[name] = buf;
    console.log("png", name, `${w}x${h}`);
  }

  // favicon.ico: three PNG images (16, 32, 48) in an ICO container.
  const sizes = [[16, out["favicon-16"]], [32, out["favicon-32"]], [48, out["favicon-48"]]];
  const head = Buffer.alloc(6); head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(sizes.length, 4);
  let offset = 6 + 16 * sizes.length;
  const entries = sizes.map(([s, b]) => { const e = Buffer.alloc(16); e[0] = s; e[1] = s; e.writeUInt16LE(1, 4); e.writeUInt16LE(32, 6); e.writeUInt32LE(b.length, 8); e.writeUInt32LE(offset, 12); offset += b.length; return e; });
  writeFileSync(new URL("favicon.ico", pngDir), Buffer.concat([head, ...entries, ...sizes.map(([, b]) => b)]));
  console.log("ico favicon.ico");
} catch (e) {
  console.error("FAILED:", e.message);
  process.exitCode = 1;
} finally {
  try { ws?.close(); } catch {}
  proc.kill();
  try { rmSync(prof, { recursive: true, force: true }); } catch {}
  process.exit(0);
}
