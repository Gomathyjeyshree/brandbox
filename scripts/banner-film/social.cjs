// node social.cjs [output folder] : renders src/social.html to 192 frames (8 s, 1920x1080) in out/social
const { spawn } = require("child_process"), fs = require("fs"), path = require("path");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), N = 192, PORT = 9334;
const out = path.resolve(process.argv[2] || path.join(__dirname, "out")), dir = path.join(out, "social");
(async () => {
  fs.mkdirSync(dir, { recursive: true });
  const chrome = spawn(process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", "--allow-file-access-from-files", "--remote-debugging-port=" + PORT, "--user-data-dir=" + path.join(out, "cdp-social"), "about:blank"], { stdio: "ignore" });
  const limit = setTimeout(() => { console.log("LIMIT"); chrome.kill(); process.exit(1); }, 540000);
  let tab;
  for (let i = 0; i < 100 && !tab; i++) { await sleep(400); try { tab = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((x) => x.type === "page"); } catch {} }
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0; const wait = {};
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) wait[m.id]?.(m.result); };
  const send = (method, params = {}) => new Promise((r) => { wait[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1600, height: 900, deviceScaleFactor: 1.2, mobile: false });
  await send("Page.navigate", { url: "file:///" + path.join(__dirname, "src/social.html").replace(/\\/g, "/") });
  await sleep(4000);
  for (let i = 0; i < N; i++) {
    const f = path.join(dir, String(i).padStart(4, "0") + ".jpg");
    if (fs.existsSync(f)) continue;
    await send("Runtime.evaluate", { expression: `R(${i / N});new Promise(r=>requestAnimationFrame(()=>r(1)))`, awaitPromise: true });
    fs.writeFileSync(f, Buffer.from((await send("Page.captureScreenshot", { format: "jpeg", quality: 93 })).data, "base64"));
  }
  console.log("done", fs.readdirSync(dir).length);
  clearTimeout(limit); chrome.kill(); setTimeout(() => process.exit(), 300);
})();
