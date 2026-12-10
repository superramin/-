"use strict";

const fs = require("fs");
const path = require("path");

const CDP_HTTP = "http://127.0.0.1:9222";
const PAGE_URL = "http://127.0.0.1:8765/?install=" + Date.now();
const OUT = path.join(__dirname, "..", "web", "preview-install.png");

async function main() {
  const targetResponse = await fetch(`${CDP_HTTP}/json/new?${encodeURIComponent(PAGE_URL)}`, { method: "PUT" });
  const target = await targetResponse.json();
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  let nextId = 1;
  const pending = new Map();

  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = nextId++;
    pending.set(id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });

  socket.onmessage = (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const request = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) request.reject(new Error(message.error.message));
      else request.resolve(message.result);
    }
  };

  await new Promise((resolve) => { socket.onopen = resolve; });
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", {
    width: 390,
    height: 844,
    deviceScaleFactor: 3,
    mobile: true,
    screenWidth: 390,
    screenHeight: 844,
  });
  await send("Page.navigate", { url: PAGE_URL });
  await new Promise((resolve) => setTimeout(resolve, 2500));
  await send("Runtime.evaluate", {
    expression: "document.getElementById('installButton').click(); document.getElementById('installDialog').showModal();",
  });
  await new Promise((resolve) => setTimeout(resolve, 700));
  const shot = await send("Page.captureScreenshot", {
    format: "png",
    fromSurface: true,
    captureBeyondViewport: false,
  });
  fs.writeFileSync(OUT, Buffer.from(shot.data, "base64"));
  console.log(`Wrote ${OUT}`);
  socket.close();
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
