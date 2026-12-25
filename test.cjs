const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
(async () => {
  const child = spawn(...[".venv/Scripts/python.exe", ["app.py"]], {
    stdio: "inherit",
    env: { ...process.env, ...{} },
  });
  let browser;
  try {
    browser = await chromium.launch({ channel: "msedge" });
    const p = await browser.newPage();
    p.setDefaultTimeout(20000);
    const errors = [];
    p.on("pageerror", (err) => errors.push(err.message));
    const url = "http://127.0.0.1:4318";
    for (let i = 0; i < 60; i++) {
      if (child.exitCode !== null) throw Error("Server stopped");
      try {
        await p.goto(url);
        break;
      } catch {
        await new Promise((r) => setTimeout(r, 200));
      }
    }
    const click = (id) => p.click("#" + id),
      fill = (id, v) => p.fill("#" + id, v),
      see = (t) => p.getByText(t, { exact: false }).first().waitFor();
    await see("LIVE");
    await p.waitForFunction(() => historyValues.length >= 2);
    const data = await (await p.request.get(url + "/api/metrics")).json();
    assert(
      data.cpu >= 0 &&
        data.cpu <= 100 &&
        data.ram > 0 &&
        data.ram <= 100 &&
        data.down >= 0 &&
        data.up >= 0 &&
        data.processes.length > 0,
    );
    assert(
      data.processes.every((v, i, a) => i === 0 || v.memory <= a[i - 1].memory),
    );
    await click("pause");
    const count = await p.evaluate(() => historyValues.length);
    await p.waitForTimeout(1600);
    assert.equal(await p.evaluate(() => historyValues.length), count);
    await fill("filter", "xyz-no-match-123");
    await see("No matching");
    await fill("filter", "");
    await click("pause");
    await p.waitForFunction((n) => historyValues.length > n, count);
    await p.route("**/api/metrics", (r) =>
      r.fulfill({
        json: {
          cpu: 44,
          ram: 57,
          cores: 8,
          free: 6.8,
          down: 130,
          up: 9,
          processes: ["Editor", "Browser", "Terminal"].map((name, i) => ({
            name,
            pid: 200 + i,
            memory: 480 - i * 120,
          })),
        },
      }),
    );
    await p.reload();
    await see("Editor");
    await click("pause");
    await p.evaluate(() => {
      historyValues.splice(
        0,
        60,
        ...Array.from({ length: 60 }, (_, i) =>
          Math.round(40 + 20 * Math.sin(i * 0.33) + 16 * Math.cos(i * 1.4)),
        ),
      );
      draw();
      document.querySelector("#stamp").textContent = "SAMPLE DATA / PAUSED";
    });
    await fill("threshold", "100");
    await see("0 of 60 samples at or above 100%");
    await fill("threshold", "55");
    await see("samples at or above 55%");
    await p.screenshot({ path: "preview.png", fullPage: true });
    await p.setViewportSize({ width: 390, height: 844 });
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    assert.equal(child.exitCode, null);
    assert.deepEqual(errors, []);
    console.log("PASS ShadowDesk");
  } finally {
    require("node:child_process").spawnSync("taskkill", [
      "/PID",
      String(child.pid),
      "/T",
      "/F",
    ]);
    await browser?.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
