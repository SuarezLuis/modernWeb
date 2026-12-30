// Everything here is enhancement: the page is complete without it.
const root = document.documentElement;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");

// mobile menu
const button = document.querySelector(".menu-button");
const nav = document.getElementById("nav");
const setMenu = (open) => {
  button.setAttribute("aria-expanded", open);
  nav.classList.toggle("open", open);
};
button.addEventListener("click", () => setMenu(button.getAttribute("aria-expanded") !== "true"));
nav.addEventListener("click", (e) => e.target.closest("a") && setMenu(false));
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.classList.contains("open")) {
    setMenu(false);
    button.focus();
  }
});

// scroll reveals
if ("IntersectionObserver" in window) {
  const reveal = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("in");
      reveal.unobserve(entry.target);
    }
  }, { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll(".reveal").forEach((el) => reveal.observe(el));
  root.classList.add("js");
}

// active section indicator
const links = [...nav.querySelectorAll("a")];
const line = nav.querySelector(".nav-line");
let current;
const mark = () => {
  const active = links.filter((a) => document.querySelector(a.hash).getBoundingClientRect().top < innerHeight * 0.4).pop();
  if (active === current) return;
  current = active;
  links.forEach((a) => (a === active ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
  line.style.width = active ? `${active.offsetWidth}px` : "0";
  if (active) line.style.transform = `translateX(${active.offsetLeft}px)`;
};
addEventListener("scroll", mark, { passive: true });
addEventListener("resize", () => { current = null; mark(); });
mark();

// Fig. 1: run a request through the agent, or select a component.
const arch = document.querySelector(".arch");
const nodes = Object.fromEntries([...arch.querySelectorAll(".node")].map((n) => [n.dataset.node, n]));
const edges = Object.fromEntries([...arch.querySelectorAll("[data-edge]")].map((e) => [e.dataset.edge, e]));
const packet = arch.querySelector(".packet");
const readout = arch.querySelector(".readout");
const runButton = arch.querySelector(".run");
const idle = readout.textContent;

// each step: edge to travel (a leading "-" travels it backwards) and what happens
const steps = [
  ["apps-api", "1. A request arrives: “When is Mochi due for vaccines?”"],
  ["api-agent", "2. The agent reads the request."],
  ["agent-tools", "3. It selects a tool: look up patient records."],
  ["tools-data", "4. The tool retrieves information."],
  ["-tools-data", "4. The record comes back: due March 3."],
  ["-agent-tools", "5. The agent writes a response."],
  ["-api-agent", "5. The response returns through the API."],
  ["-apps-api", "Done: “Mochi is due on March 3.” (Fictional data.)"],
];

let run = 0;
const clear = () => {
  run++;
  arch.classList.remove("focus");
  packet.style.opacity = 0;
  Object.values(nodes).forEach((n) => { n.classList.remove("on"); n.removeAttribute("aria-pressed"); });
  Object.values(edges).forEach((e) => e.classList.remove("on"));
  runButton.textContent = "Run an agent";
  readout.textContent = idle;
};
const light = (key) => {
  edges[key].classList.add("on");
  key.split("-").forEach((n) => nodes[n].classList.add("on"));
};

const select = (name) => {
  clear();
  arch.classList.add("focus");
  nodes[name].classList.add("on");
  nodes[name].setAttribute("aria-pressed", "true");
  if (name === "cloud") ["api", "agent", "data"].forEach((n) => nodes[n].classList.add("on"));
  else Object.keys(edges).filter((k) => k.split("-").includes(name)).forEach(light);
  readout.textContent = nodes[name].dataset.info;
};

const travel = (path, back, id) => new Promise((done) => {
  const length = path.getTotalLength();
  let start;
  const step = (time) => {
    if (id !== run) return done();
    start ??= time;
    const t = Math.min(1, (time - start) / 650);
    const point = path.getPointAtLength(length * (back ? 1 - t : t));
    packet.style.left = `${point.x}%`;
    packet.style.top = `${point.y}%`;
    packet.style.opacity = 1;
    time - start < 1300 ? requestAnimationFrame(step) : done();
  };
  requestAnimationFrame(step);
});

const play = async () => {
  clear();
  const id = run;
  runButton.textContent = "Run again";
  // without motion, show the whole route and tell it in one go
  if (reduced.matches) {
    steps.forEach(([edge]) => light(edge.replace(/^-/, "")));
    readout.textContent = steps.map(([, text]) => text).join(" ");
    return;
  }
  for (const [edge, text] of steps) {
    const key = edge.replace(/^-/, "");
    Object.values(edges).forEach((e) => e.classList.remove("on"));
    Object.values(nodes).forEach((n) => n.classList.remove("on"));
    light(key);
    readout.textContent = text;
    await travel(edges[key], edge.startsWith("-"), id);
    if (id !== run) return;
  }
  packet.style.opacity = 0;
};

Object.keys(nodes).forEach((name) => nodes[name].addEventListener("click", () => select(name)));
runButton.addEventListener("click", play);
arch.querySelector(".reset").addEventListener("click", clear);
arch.addEventListener("keydown", (e) => e.key === "Escape" && clear());
arch.querySelector(".arch-controls").hidden = false;
// runs once after the drawing finishes, unless the visitor got there first
if (!reduced.matches) setTimeout(() => run === 0 && scrollY < 200 && play(), 1900);

// Fig. 2: the waveform reshapes into the pipeline as the figure scrolls into view.
const wide = matchMedia("(min-width: 64rem)");
const morph = document.querySelector(".morph-stage");
const wave = morph.querySelector("canvas");
const pen = wave.getContext("2d");
if (pen) {
  const steps = [...morph.querySelectorAll(".stages li")];
  const POINTS = 96;
  let boxes = [], w = 0, h = 0, rows = 24, queued = false;
  const clamp = (n) => Math.min(1, Math.max(0, n));
  const ease = (n) => n * n * (3 - 2 * n);

  // a point a fraction u of the way around a rectangle
  const around = (box, u) => {
    let d = u * 2 * (box.w + box.h);
    if (d < box.w) return [box.x + d, box.y];
    if ((d -= box.w) < box.h) return [box.x + box.w, box.y + d];
    if ((d -= box.h) < box.w) return [box.x + box.w - d, box.y + box.h];
    return [box.x, box.y + box.h - (d - box.w)];
  };

  const render = () => {
    queued = false;
    const top = morph.getBoundingClientRect().top;
    const p = reduced.matches ? 1 : clamp((innerHeight * 0.85 - top) / (innerHeight * 0.6));
    morph.style.setProperty("--shown", clamp((p - 0.6) / 0.35));
    pen.clearRect(0, 0, w, h);
    if (p >= 1) return;
    const stage = Math.min(h, 300);
    const start = Math.max(0, Math.min(h - stage, innerHeight * 0.2 - top));
    for (let r = 0; r < rows; r++) {
      const depth = r / (rows - 1);
      const box = boxes[Math.floor((r * steps.length) / rows)];
      const t = ease(clamp(p * 1.35 - depth * 0.35));
      pen.beginPath();
      for (let i = 0; i <= POINTS; i++) {
        const u = i / POINTS - 0.5;
        const envelope = Math.exp(-u * u * 12);
        const y3d = Math.abs(Math.sin(u * 24 + p * 9 + r * 0.45) * 0.55 + Math.sin(u * 57 - p * 14 + r) * 0.3 + Math.sin(u * 11 + p * 5) * 0.4);
        const x0 = w / 2 + u * w * (0.65 + depth * 0.35);
        const y0 = start + stage * (0.3 + depth * 0.65) - y3d * envelope * Math.min(stage * 0.3, 90) * (0.5 + depth);
        const [x1, y1] = around(box, i / POINTS);
        const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
        i ? pen.lineTo(x, y) : pen.moveTo(x, y);
      }
      pen.strokeStyle = r % 8 ? "#17242a" : "#b84224";
      pen.globalAlpha = (0.3 + depth * 0.6) * (1 - clamp((p - 0.85) / 0.15));
      pen.stroke();
    }
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(render); } };

  new ResizeObserver(() => {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    w = morph.clientWidth;
    h = morph.clientHeight;
    rows = wide.matches ? 24 : 12; // lighter on phones
    wave.width = w * ratio;
    wave.height = h * ratio;
    pen.setTransform(ratio, 0, 0, ratio, 0, 0);
    const origin = morph.getBoundingClientRect();
    boxes = steps.map((li) => {
      const b = li.getBoundingClientRect();
      return { x: b.left - origin.left, y: b.top - origin.top, w: b.width, h: b.height };
    });
    queue();
  }).observe(morph);
  addEventListener("scroll", queue, { passive: true });
  reduced.addEventListener("change", queue);
}

// AI receptionist: walk a fictional conversation through the system.
const reception = document.querySelector(".reception");
const stages = [...reception.querySelectorAll(".flow li")];
const said = reception.querySelector(".said");
const conversations = {
  voice: ["A call comes in: “Can I move Mochi's visit?”", "The assistant asks which day would suit.", "It checks the fictional schedule and finds Friday at 10:00.", "The exchange is saved to the conversation.", "The caller asks about a bill, so a staff member takes over."],
  sms: ["A text arrives: “Do you have anything Friday?”", "The assistant replies and asks which pet.", "It checks the fictional schedule and offers 10:00.", "The thread is saved, so the next text has context.", "A medical question comes up, so a staff member takes over."],
};
let timers = [];
reception.querySelectorAll("[data-channel]").forEach((button) => button.addEventListener("click", () => {
  timers.forEach(clearTimeout);
  reception.querySelectorAll("[data-channel]").forEach((b) => b.setAttribute("aria-pressed", b === button));
  const lines = conversations[button.dataset.channel];
  stages.forEach((s) => s.classList.remove("on"));
  if (reduced.matches) {
    stages.forEach((s) => s.classList.add("on"));
    said.textContent = lines.join(" ");
    return;
  }
  timers = lines.map((line, i) => setTimeout(() => {
    stages.forEach((s, at) => s.classList.toggle("on", at === i));
    said.textContent = line;
  }, i * 1800));
}));
reception.querySelector(".rewind").addEventListener("click", () => {
  timers.forEach(clearTimeout);
  reception.querySelectorAll("[data-channel]").forEach((b) => b.removeAttribute("aria-pressed"));
  stages.forEach((s) => s.classList.remove("on"));
  said.textContent = "";
});
reception.querySelector(".channels").hidden = false;

document.querySelector(".year").textContent = new Date().getFullYear();

console.log("Looking under the hood? Good instinct. Hiring instead of hacking? https://www.linkedin.com/in/suarez-luis/\nPsst: up up down down left right left right B A");

// Konami code flies an RC plane across the page
const konami = "ArrowUp,ArrowUp,ArrowDown,ArrowDown,ArrowLeft,ArrowRight,ArrowLeft,ArrowRight,b,a";
const typed = [];
document.addEventListener("keydown", (e) => {
  typed.push(e.key.length === 1 ? e.key.toLowerCase() : e.key);
  if (typed.length > 10) typed.shift();
  if (typed.join() !== konami || document.querySelector(".flyby")) return;
  const plane = document.createElement("div");
  plane.className = "flyby";
  plane.setAttribute("aria-hidden", "true");
  plane.innerHTML = '<svg viewBox="0 0 240 200"><path d="M120 14c7 0 10 12 10 28v24l96 8v22l-96 4-4 58 30 10v14l-36-4-36 4v-14l30-10-4-58-96-4V74l96-8V42c0-16 3-28 10-28z"/></svg>';
  document.body.append(plane);
  const flight = reduced.matches
    ? plane.animate([{ left: "45vw" }, { left: "45vw" }], 2000)
    : plane.animate([{ left: "-8rem", top: "65vh" }, { left: "45vw", top: "30vh" }, { left: "105vw", top: "45vh" }], { duration: 3500, easing: "ease-in-out" });
  flight.onfinish = () => plane.remove();
});
