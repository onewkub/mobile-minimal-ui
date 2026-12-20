import http from "node:http";
import net from "node:net";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const clientDir = path.join(rootDir, "client");

const port = Number(process.env.PORT || 4173);
const targetUrl = new URL(process.env.TARGET || "http://127.0.0.1:3338");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
};

function serveLocalFile(res, fullPath) {
  if (!fullPath.startsWith(rootDir) || !fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
    return;
  }
  const ext = path.extname(fullPath).toLowerCase();
  res.writeHead(200, {
    "Content-Type": MIME[ext] || "application/octet-stream",
    "Cache-Control": "no-store, no-cache, must-revalidate",
    "Access-Control-Allow-Origin": "*",
  });
  fs.createReadStream(fullPath).pipe(res);
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || "/").split("?")[0];

  // 1. Local dev harness & /client/* direct access
  if (urlPath.startsWith("/dev/") || urlPath.startsWith("/client/")) {
    serveLocalFile(res, path.resolve(rootDir, urlPath.slice(1)));
    return;
  }

  // 2. Intercept mobile-minimal-ui mod files and serve live from ./client/
  const modMatch = urlPath.match(/\/mobile-minimal-ui\/([^/]+)$/);
  if (modMatch) {
    const fileName = decodeURIComponent(modMatch[1]);
    const localFile = path.resolve(clientDir, fileName);
    if (localFile.startsWith(clientDir) && fs.existsSync(localFile) && !fs.statSync(localFile).isDirectory()) {
      console.log(`[live-mod] ${req.method} ${urlPath} -> client/${fileName}`);
      serveLocalFile(res, localFile);
      return;
    }
  }

  // 3. Proxy everything else to the running Ragnarok Offline server (:3338)
  const headers = { ...req.headers, host: targetUrl.host };
  const proxyReq = http.request(
    {
      hostname: targetUrl.hostname,
      port: targetUrl.port || 80,
      path: req.url,
      method: req.method,
      headers,
    },
    (proxyRes) => {
      res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
      proxyRes.pipe(res);
    },
  );

  proxyReq.on("error", (err) => {
    if (!res.headersSent) {
      res.writeHead(502, { "Content-Type": "text/plain; charset=utf-8" });
    }
    res.end(
      `Cannot reach ${targetUrl.origin} (${err.message}).\n` +
      `Make sure Ragnarok Offline is running, or set TARGET=http://127.0.0.1:3338`,
    );
  });

  req.pipe(proxyReq);
});

// Forward WebSocket upgrades (used for game server traffic)
server.on("upgrade", (req, socket, head) => {
  const upstream = net.connect(Number(targetUrl.port || 80), targetUrl.hostname, () => {
    const rawHeaders = Object.entries({ ...req.headers, host: targetUrl.host })
      .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v}`)
      .join("\r\n");
    upstream.write(`${req.method} ${req.url} HTTP/${req.httpVersion}\r\n${rawHeaders}\r\n\r\n`);
    if (head?.length) upstream.write(head);
    socket.pipe(upstream);
    upstream.pipe(socket);
  });
  upstream.on("error", () => socket.destroy());
  socket.on("error", () => upstream.destroy());
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Live Game Proxy  : http://127.0.0.1:${port}/`);
  console.log(`Proxying to      : ${targetUrl.origin}`);
  console.log(`Live Mod Override: /mobile-minimal-ui/* -> ${clientDir}`);
  console.log(`UI Harness       : http://127.0.0.1:${port}/dev/harness.html`);
});
