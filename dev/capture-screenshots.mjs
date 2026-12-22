// Writes the README screenshots to docs/screenshots/ from the UI harness: `node dev/capture-screenshots.mjs`.
//
// The pictures must never hold Gravity assets, so the game is not involved at all: this serves
// only dev/ and client/ (mock data and the mod's own art) and the browser cannot reach any other
// host. Needs Edge or Chrome; set BROWSER to use another Chromium.
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// The tablet the mod is tuned on, in CSS pixels. `--viewport=822x370` takes the phone's instead;
// `--out=<dir>` chooses where the pictures go (by default docs/screenshots, or a folder named for
// the size when a viewport is given, so the README pictures are never overwritten by a phone size).
const option = (name) => process.argv.find((arg) => arg.startsWith(`--${name}=`))?.slice(name.length + 3);
const [width, height] = (option("viewport") ?? "1164x777").split("x").map(Number);
if (!(width > 0 && height > 0)) throw new Error("--viewport must look like 822x370.");
const viewport = { width, height };
const outDir = path.resolve(
  option("out") ?? path.join(root, "docs", "screenshots", option("viewport") ? `${width}x${height}` : ""),
);

const SHOTS = [
  { name: "hud", windows: [] },
  { name: "character", windows: ["EquipmentV4", "WinStats"] },
  { name: "equip-inventory", windows: ["EquipmentV4", "InventoryV3"] },
  { name: "equip-inventory-dark", theme: "dark", windows: ["EquipmentV4", "InventoryV3"] },
  { name: "skill-tree", theme: "dark", windows: ["SkillListV2"] },
];

// Layout that the game client's own CSS gives these parts and the harness mocks leave out.
const CLIENT_LAYOUT = ".titlebar { display: flex; align-items: center; gap: 8px; } #InventoryV3 .tabs { display: flex; }";

const TYPES = { ".html": "text/html", ".js": "application/javascript", ".mjs": "application/javascript", ".jpg": "image/jpeg" };

const server = http.createServer((req, res) => {
  const file = path.join(root, decodeURIComponent((req.url || "/").split("?")[0]));
  const allowed = ["dev", "client"].some((dir) => file.startsWith(path.join(root, dir) + path.sep));
  if (!allowed || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    if (req.url !== "/favicon.ico") console.warn(`  not served: ${req.url}`);
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const harness = `http://127.0.0.1:${server.address().port}/dev/harness.html`;

const browserPath = [
  process.env.BROWSER,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
].find((candidate) => candidate && fs.existsSync(candidate));
if (!browserPath) throw new Error("No Edge or Chrome found; set BROWSER to its path.");

const profile = fs.mkdtempSync(path.join(os.tmpdir(), "mobile-minimal-ui-shots-"));
const browser = spawn(browserPath, [
  "--headless=new",
  "--remote-debugging-port=0",
  `--user-data-dir=${profile}`,
  "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1",
  "--no-first-run",
  "--hide-scrollbars",
  "about:blank",
]);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function debuggerUrl() {
  const portFile = path.join(profile, "DevToolsActivePort");
  for (let i = 0; i < 100; i++) {
    if (fs.existsSync(portFile)) {
      const port = fs.readFileSync(portFile, "utf8").split("\n")[0];
      const pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const page = pages.find((p) => p.type === "page");
      if (page) return page.webSocketDebuggerUrl;
    }
    await sleep(100);
  }
  throw new Error("The browser did not start.");
}

try {
  const socket = new WebSocket(await debuggerUrl());
  await new Promise((resolve, reject) => {
    socket.onopen = resolve;
    socket.onerror = reject;
  });
  let lastId = 0;
  const pending = new Map();
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    pending.get(message.id)?.(message);
    pending.delete(message.id);
  };
  const send = async (method, params = {}) => {
    const id = ++lastId;
    const reply = new Promise((resolve) => pending.set(id, resolve));
    socket.send(JSON.stringify({ id, method, params }));
    const { result, error } = await reply;
    if (error) throw new Error(`${method}: ${error.message}`);
    return result;
  };
  const evaluate = async (expression) => {
    const { result, exceptionDetails } = await send("Runtime.evaluate", { expression, returnByValue: true });
    if (exceptionDetails) throw new Error(exceptionDetails.text);
    return result.value;
  };

  await send("Emulation.setDeviceMetricsOverride", { ...viewport, deviceScaleFactor: 1.5, mobile: false });
  await send("Emulation.setTouchEmulationEnabled", { enabled: true });
  fs.mkdirSync(outDir, { recursive: true });

  for (const shot of SHOTS) {
    await send("Page.navigate", { url: harness });
    await sleep(300);
    await evaluate(`localStorage.clear();
      localStorage.setItem("ragnarok:plugin:mobile-ui:layout", '{"mode":"on"}');
      localStorage.setItem("ragnarok:plugin:mobile-minimal-ui:theme", "${shot.theme || "light"}");`);
    await send("Page.reload");
    await sleep(500);
    for (let i = 0; !(await evaluate(`document.getElementById("dev-status")?.textContent.startsWith("Mod Loaded")`)); i++) {
      if (i > 50) throw new Error("The harness did not load the mod.");
      await sleep(100);
    }
    // Close every Window, open this shot's in order, then take the harness's own controls out.
    await evaluate(`for (const open of document.querySelectorAll("#dev-bar [data-toggle]:not(.off)")) open.click();
      for (const name of ${JSON.stringify(shot.windows)}) {
        const button = document.querySelector('#dev-bar [data-toggle="' + name + '"]');
        if (button.classList.contains("off")) button.click();
      }
      for (const host of document.querySelectorAll("[data-mock-comp]")) {
        const style = document.createElement("style");
        style.textContent = ${JSON.stringify(CLIENT_LAYOUT)};
        host.shadowRoot.append(style);
      }
      // The client writes only the number here; its label is the mod's.
      const points = document.querySelector('[data-mock-comp="WinStats"]').shadowRoot.querySelector(".statuspoint");
      points.textContent = points.textContent.replace(/\\D+/g, "");
      document.getElementById("ragnarok-mobile").shadowRoot.getElementById("displayButton").style.display = "none";
      document.getElementById("dev-bar").style.display = "none";`);
    await sleep(800);
    const { data } = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(outDir, `${shot.name}.png`), Buffer.from(data, "base64"));
    console.log(path.relative(root, path.join(outDir, `${shot.name}.png`)));
  }
  await send("Browser.close").catch(() => {});
  socket.close();
} finally {
  browser.kill();
  server.close();
  await sleep(500);
  fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
