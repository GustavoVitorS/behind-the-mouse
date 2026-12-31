"use strict";
const $ = (selector) => document.querySelector(selector);
const canvas = $("#world"),
  ctx = canvas.getContext("2d");
const glow = document.createElement("canvas"),
  light = glow.getContext("2d");
const range = $("#range"),
  count = $("#count");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const palettes = [
  ["#29efff", "#1995ff", "#6160ff", "#bf47ff", "#ff41ad"],
  ["#ff315a", "#ff7032", "#ffac42", "#ffe284", "#ff486d"],
  ["#106dff", "#11bffe", "#39ffe7", "#5bff90", "#d7ff70"],
  ["#ff57cc", "#ffbfdf", "#a8bfff", "#be73ff", "#7248ff"],
  ["#7995bc", "#b9d9ff", "#f2fbff", "#a3faff", "#7da4ff"],
];
const lines = [],
  touches = new Map(),
  mouse = { x: 0.5, y: 0.5 };
const tau = Math.PI * 2,
  limit = (x, min, max) => Math.min(max, Math.max(min, x));
const stars = Array.from({ length: 320 }, () => [
  Math.random(),
  Math.random(),
  Math.random(),
]);
let width,
  height,
  base,
  scale,
  time = 0,
  previous = 0,
  frame,
  palette = 0;
let paused = reduced.matches,
  hover = false,
  held = false,
  expansion = 1;
const trailLength = 108;
function orbit(i) {
  const phase = i * 2.39996;
  return {
    x: 0.5,
    y: 0.5,
    phase,
    radius: 0.35 + 0.65 * ((i * 0.618 + 0.21) % 1),
    speed: 1.7 + 2.1 * ((i * 0.371) % 1),
    rate: 3.6 + 7 * ((i * 0.711) % 1),
    path: new Float32Array(trailLength * 2),
    head: 0,
    length: 0,
  };
}
function setCount(value) {
  const n = limit(Math.round(Number(value) || 1), 1, 150);
  while (lines.length < n) {
    const line = orbit(lines.length);
    if (lines.length) {
      line.x = lines[0].x;
      line.y = lines[0].y;
    }
    lines.push(line);
  }
  lines.length = n;
  count.value = range.value = n;
  if (paused) {
    move(0);
    paint();
  }
}
function resize() {
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  base = Math.min(width, height);
  scale = Math.min(
    devicePixelRatio || 1,
    2,
    Math.sqrt(3500000 / (width * height)),
  );
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  glow.width = Math.ceil(width / 4);
  glow.height = Math.ceil(height / 4);
  if (!lines.length) {
    setCount(45);
    for (let i = 0; i < 180; i++) move(1 / 60);
  }
  paint();
}
function move(dt) {
  time += dt;
  const targets = touches.size
    ? [...touches.values()]
    : hover
      ? [mouse]
      : [
          {
            x: 0.5 + 0.335 * Math.sin(time * 0.89),
            y: 0.46 + 0.25 * Math.sin(time * 1.78 + 0.27),
          },
        ];
  const pressed = held || touches.size;
  expansion += ((pressed ? 1.65 : 1) - expansion) * (1 - Math.exp(-6 * dt));
  const size = Math.min(118, base * 0.129) * expansion;
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i],
      p = targets[i % targets.length];
    const catchUp = 1 - Math.exp(-l.rate * dt);
    l.x += (p.x - l.x) * catchUp;
    l.y += (p.y - l.y) * catchUp;
    l.phase += dt * l.speed * (pressed ? 1.36 : 1);
    const r = size * l.radius * (0.87 + 0.13 * Math.sin(time * 2 + i));
    const x = l.x + (Math.cos(l.phase) * r) / width;
    const y = l.y + (Math.sin(l.phase) * r) / height;
    l.head = (l.head + 2) % l.path.length;
    l.path[l.head] = limit(x, 0, 1);
    l.path[l.head + 1] = limit(y, 0, 1);
    l.length = Math.min(l.length + 1, trailLength);
  }
}
function paint() {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#bbdaff";
  for (const [x, y, s] of stars) {
    ctx.globalAlpha = s * (0.29 + 0.19 * Math.sin(time + s * 78));
    ctx.fillRect(x * width, y * height, 0.4 + s * 1.15, 0.4 + s * 1.15);
  }
  ctx.lineCap = ctx.lineJoin = "round";
  const weight =
    limit(base / 780, 0.85, 1.55) *
    limit(Math.sqrt(45 / lines.length), 0.62, 1.55);
  const colors = palettes[palette];
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i],
      a = l.path;
    ctx.strokeStyle = ctx.fillStyle = colors[i % colors.length];
    let j = l.head;
    // Draw the ribbon in sections so its width and brightness taper independently.
    for (let start = 0; start < l.length - 1; start += 9) {
      const fade = 1 - start / trailLength;
      ctx.globalAlpha = 0.89 * fade ** 1.45;
      ctx.lineWidth =
        weight * (0.45 + 2.45 * fade) * (0.86 + 0.2 * Math.sin(i + time * 3));
      ctx.beginPath();
      ctx.moveTo(a[j] * width, a[j + 1] * height);
      for (let n = start; n < Math.min(start + 9, l.length - 1); n++) {
        j = (j + a.length - 2) % a.length;
        ctx.lineTo(a[j] * width, a[j + 1] * height);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(a[l.head] * width, a[l.head + 1] * height, 2.4 * weight, 0, tau);
    ctx.fill();
    ctx.fillStyle = "#f0ffff";
    ctx.beginPath();
    ctx.arc(a[l.head] * width, a[l.head + 1] * height, 1.1 * weight, 0, tau);
    ctx.fill();
  }
  // A quarter-size light pass avoids a separate blur for each line.
  light.clearRect(0, 0, glow.width, glow.height);
  light.drawImage(canvas, 0, 0, glow.width, glow.height);
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.globalAlpha = 0.83;
  ctx.drawImage(glow, 0, 0, width, height);
  if ("filter" in light) {
    light.clearRect(0, 0, glow.width, glow.height);
    light.filter = "blur(2px)";
    light.drawImage(canvas, 0, 0, glow.width, glow.height);
    light.filter = "none";
    ctx.globalAlpha = 0.43;
    ctx.drawImage(glow, 0, 0, width, height);
  }
  ctx.restore();
}
let accumulator = 0;
function tick(now) {
  accumulator += Math.min((now - previous) / 1000, 0.06);
  previous = now;
  if (accumulator >= 1 / 60) {
    while (accumulator >= 1 / 60) {
      move(1 / 60);
      accumulator -= 1 / 60;
    }
    paint();
  }
  frame = requestAnimationFrame(tick);
}
function sync() {
  cancelAnimationFrame(frame);
  const label = paused ? "Retomar" : "Pausar";
  $("#pause").title = label + " (Espaço)";
  $("#pause").setAttribute("aria-label", label);
  $("#pause path").setAttribute(
    "d",
    paused ? "M6 4L19 12L6 20Z" : "M8 5v14M16 5v14",
  );
  if (!document.hidden && !paused) {
    previous = performance.now();
    frame = requestAnimationFrame(tick);
  }
}
function recolor() {
  const colors = palettes[palette];
  $("#palette span").style.background =
    "conic-gradient(" + [...colors, colors[0]].join(",") + ")";
  document.documentElement.style.setProperty("--accent", colors[0]);
  paint();
}
function point(e) {
  return { x: e.clientX / width, y: e.clientY / height };
}
canvas.onpointerdown = (e) => {
  if (e.button !== 0) return;
  canvas.setPointerCapture(e.pointerId);
  if (e.pointerType === "mouse") {
    hover = held = true;
    Object.assign(mouse, point(e));
  } else {
    hover = false;
    touches.set(e.pointerId, point(e));
  }
};
canvas.onpointermove = (e) => {
  if (e.pointerType === "mouse") {
    hover = true;
    Object.assign(mouse, point(e));
  } else if (touches.has(e.pointerId)) touches.set(e.pointerId, point(e));
};
function release(e) {
  touches.delete(e.pointerId);
  if (e.pointerType === "mouse") held = false;
}
canvas.onpointerup =
  canvas.onpointercancel =
  canvas.onlostpointercapture =
    release;
canvas.onpointerleave = (e) => {
  if (e.pointerType === "mouse" && !held) hover = false;
};
function clearPointers() {
  touches.clear();
  hover = held = false;
}
window.onblur = clearPointers;
document.onvisibilitychange = () => {
  clearPointers();
  sync();
};
range.oninput = () => setCount(range.value);
count.oninput = () => {
  if (count.validity.valid && count.value !== "") setCount(count.value);
};
count.onchange = () => setCount(count.value);
count.onblur = () => setCount(count.value);
count.onfocus = () => count.select();
count.onkeydown = (e) => {
  if (e.key === "Enter") count.blur();
};
$("#palette").onclick = () => {
  palette = (palette + 1) % palettes.length;
  recolor();
};
$("#pause").onclick = () => {
  paused = !paused;
  sync();
};
$("#toggle").onclick = () => {
  const hidden = ($("#panel").hidden = !$("#panel").hidden);
  const label = hidden ? "Mostrar controles" : "Ocultar controles";
  $("#toggle").setAttribute("aria-expanded", !hidden);
  $("#toggle").setAttribute("aria-label", label);
  $("#toggle").title = label + " (H)";
};
window.onkeydown = (e) => {
  if (
    e.target.tagName === "INPUT" ||
    e.repeat ||
    e.metaKey ||
    e.ctrlKey ||
    e.altKey
  )
    return;
  if (e.code === "Space" && e.target.tagName !== "BUTTON") {
    e.preventDefault();
    $("#pause").click();
  }
  if (e.code === "KeyH") $("#toggle").click();
  if (e.code === "KeyC") $("#palette").click();
};
reduced.onchange = () => {
  paused = reduced.matches;
  sync();
};
resize();
recolor();
sync();
new ResizeObserver(resize).observe(canvas);
