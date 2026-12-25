"use strict";
const $ = (id) => document.getElementById(id);
const show = (message) => ($("status").textContent = message);
function element(tag, text, cls = "") {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = cls;
  return node;
}
function bind(id, fn) {
  const node = $(id);
  node.addEventListener(
    node.tagName === "FORM" ? "submit" : "click",
    async (event) => {
      event.preventDefault();
      const button = event.submitter || node;
      button.disabled = true;
      show("Working…");
      try {
        await fn();
        if ($("status").textContent === "Working…") show("");
      } catch (error) {
        show(error.message);
      } finally {
        button.disabled = false;
      }
    },
  );
}
async function api(path, data) {
  const res = await fetch(
    "/api/" + path,
    data
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }
      : {},
  );
  const result = await res.json();
  if (!res.ok) throw Error(result.error);
  return result;
}

const historyValues = [];
let paused = false,
  processes = [];
function renderRows() {
  const query = $("filter").value.trim().toLowerCase();
  $("rows").replaceChildren();
  for (const proc of processes.filter((p) =>
    p.name.toLowerCase().includes(query),
  )) {
    const row = element("div", proc.name + " · PID " + proc.pid, "row item");
    row.append(element("b", proc.memory + " MiB"));
    $("rows").append(row);
  }
  if (!$("rows").childElementCount)
    $("rows").textContent = "No matching processes.";
}
$("threshold").oninput = draw;
function draw() {
  const threshold = Number($("threshold").value);
  $("warnings").textContent =
    historyValues.filter((v) => v >= threshold).length +
    " of " +
    historyValues.length +
    " samples at or above " +
    threshold +
    "%";
  const ctx = $("graph").getContext("2d");
  ctx.clearRect(0, 0, 960, 170);
  ctx.fillStyle = "#25424e";
  for (let i = 0; i <= 4; i++) ctx.fillRect(0, 5 + i * 40, 960, 1);
  historyValues.forEach((v, i) => {
    const height = Math.max(2, 1.6 * v);
    ctx.fillStyle = v >= threshold ? "#ffae6b" : "#49eac6";
    ctx.fillRect(
      (60 - historyValues.length + i) * 16,
      165 - height,
      12,
      height,
    );
  });
}
async function sample() {
  try {
    if (paused) return;
    const data = await api("metrics");
    if (paused) return;
    show("");
    $("stamp").textContent = "LIVE  /  " + new Date().toLocaleTimeString();
    $("cards").replaceChildren();
    for (const [label, value, detail] of [
      ["CPU", data.cpu + "%", data.cores + " logical cores"],
      ["Memory", data.ram + "%", data.free + " GiB available"],
      ["Network", data.down + " KiB/s ↓", data.up + " KiB/s ↑"],
    ]) {
      const card = element("article", label);
      card.append(element("strong", value), element("small", detail));
      $("cards").append(card);
    }
    historyValues.push(data.cpu);
    if (historyValues.length > 60) historyValues.shift();
    processes = data.processes;
    draw();
    renderRows();
  } catch {
    show("Monitor unavailable. Retrying…");
    $("stamp").textContent = "STALE";
  } finally {
    setTimeout(sample, 1000);
  }
}
$("filter").oninput = renderRows;
$("pause").onclick = () => {
  paused = !paused;
  $("pause").textContent = paused ? "Resume updates" : "Pause updates";
  $("stamp").textContent = paused ? "PAUSED" : "Connecting…";
};
sample();
