"use strict";

const fs = require("fs");
const path = require("path");

const CDP_HTTP = "http://127.0.0.1:9222";
const WIDTH = Number(process.env.WIDTH || 390);
const HEIGHT = Number(process.env.HEIGHT || 844);
const PAGE_URL = "http://127.0.0.1:8765/?screenshot=" + Date.now();
const OUT = process.env.OUT
  ? path.resolve(process.env.OUT)
  : path.join(__dirname, "..", "web", "preview-iphone.png");

async function createTarget() {
  const response = await fetch(`${CDP_HTTP}/json/new?${encodeURIComponent(PAGE_URL)}`, {
    method: "PUT",
  });
  if (!response.ok) throw new Error(`Could not create target: ${response.status}`);
  return response.json();
}

function connect(url) {
  return new Promise((resolve, reject) => {
    const socket = new WebSocket(url);
    const pending = new Map();
    let nextId = 1;

    socket.onopen = () => {
      resolve({
        send(method, params = {}) {
          return new Promise((resolveCommand, rejectCommand) => {
            const id = nextId++;
            pending.set(id, { resolve: resolveCommand, reject: rejectCommand });
            socket.send(JSON.stringify({ id, method, params }));
          });
        },
        close() { socket.close(); },
      });
    };

    socket.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.id && pending.has(message.id)) {
        const request = pending.get(message.id);
        pending.delete(message.id);
        if (message.error) request.reject(new Error(message.error.message));
        else request.resolve(message.result);
      }
    };

    socket.onerror = (event) => reject(new Error(String(event.message || "WebSocket error")));
  });
}

async function main() {
  const target = await createTarget();
  const client = await connect(target.webSocketDebuggerUrl);

  await client.send("Page.enable");
  await client.send("Runtime.enable");
  await client.send("Network.enable");
  await client.send("Network.clearBrowserCache");
  await client.send("Runtime.evaluate", {
    expression: `(async () => {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(registrations.map((registration) => registration.unregister()));
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));
    })()`,
    awaitPromise: true,
  });
  await client.send("Emulation.setDeviceMetricsOverride", {
    width: WIDTH,
    height: HEIGHT,
    deviceScaleFactor: 3,
    mobile: true,
    screenWidth: WIDTH,
    screenHeight: HEIGHT,
  });
  await client.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
  await client.send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-color-scheme", value: "dark" }],
  });
  await client.send("Page.navigate", { url: PAGE_URL });

  await new Promise((resolve) => setTimeout(resolve, 2500));

  const metrics = await client.send("Runtime.evaluate", {
    expression: "JSON.stringify({w: innerWidth, h: innerHeight, dpr: devicePixelRatio, sw: !!navigator.serviceWorker})",
    returnByValue: true,
  });
  console.log(metrics.result.value);

  const shot = await client.send("Page.captureScreenshot", {
    format: "png",
    fromSurface: true,
    captureBeyondViewport: false,
  });
  fs.writeFileSync(OUT, Buffer.from(shot.data, "base64"));
  console.log(`Wrote ${OUT}`);
  client.close();
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
