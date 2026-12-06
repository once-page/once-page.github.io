const links = [...document.querySelectorAll(".nav a")];
const sections = links
  .map((a) => document.querySelector(a.getAttribute("href")))
  .filter(Boolean);

function syncNav() {
  const line = 140;
  let current = sections[0];
  for (const section of sections) {
    if (section.getBoundingClientRect().top <= line) current = section;
  }
  const id = "#" + current.id;
  for (const link of links) {
    link.classList.toggle("active", link.getAttribute("href") === id);
  }
}

document.addEventListener("scroll", syncNav, { passive: true });
window.addEventListener("hashchange", syncNav);
syncNav();

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const tabs = [...document.querySelectorAll(".tabs button")];
const panels = {
  qwen: document.getElementById("table-qwen"),
  llava: document.getElementById("table-llava"),
};

function showTable(key) {
  const next = panels[key];
  for (const [name, panel] of Object.entries(panels)) {
    if (name === key) continue;
    panel.hidden = true;
    panel.classList.remove("fade-in");
  }
  if (reduceMotion) {
    next.hidden = false;
    return;
  }
  next.classList.remove("fade-in");
  next.style.opacity = "0";
  next.hidden = false;
  void next.offsetWidth;
  next.style.opacity = "";
  next.classList.add("fade-in");
}

for (const tab of tabs) {
  tab.addEventListener("click", () => {
    const key = tab.dataset.model;
    if (tab.getAttribute("aria-selected") === "true") return;
    for (const button of tabs) {
      const on = button === tab;
      button.setAttribute("aria-selected", on ? "true" : "false");
    }
    showTable(key);
  });
}

function formatMetric(value, el) {
  const raw = el.dataset.value;
  const decimals = raw.includes(".") ? raw.split(".")[1].length : 0;
  const shown = value.toFixed(decimals);
  return (el.dataset.prefix || "") + shown + (el.dataset.suffix || "");
}

function countMetric(el, delay) {
  const target = Number(el.dataset.value);
  const duration = 800;
  const startAt = performance.now() + delay;
  function frame(now) {
    if (now < startAt) {
      requestAnimationFrame(frame);
      return;
    }
    const t = Math.min(1, (now - startAt) / duration);
    const eased = 1 - (1 - t) ** 3;
    el.textContent = formatMetric(target * eased, el);
    if (t < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

const metrics = document.querySelector(".metrics");
if (metrics && !reduceMotion) {
  const numbers = [...metrics.querySelectorAll("strong[data-value]")];
  const metricObserver = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    metricObserver.disconnect();
    for (const el of numbers) el.textContent = formatMetric(0, el);
    numbers.forEach((el, index) => countMetric(el, index * 80));
  }, { threshold: 0.2 });
  metricObserver.observe(metrics);
}

const steps = document.querySelector(".steps");
if (steps && !reduceMotion) {
  steps.classList.add("is-pending");
  const items = [...steps.children];
  let stepTimers = [];
  let stepsArmed = true;

  function clearStepTimers() {
    for (const id of stepTimers) window.clearTimeout(id);
    stepTimers = [];
  }

  function resetSteps() {
    clearStepTimers();
    for (const item of items) item.classList.remove("is-lit");
  }

  function playSteps() {
    clearStepTimers();
    for (const item of items) item.classList.remove("is-lit");
    void steps.offsetWidth;
    requestAnimationFrame(() => {
      items.forEach((item, index) => {
        stepTimers.push(window.setTimeout(() => item.classList.add("is-lit"), index * 200));
      });
    });
  }

  const stepObserver = new IntersectionObserver((entries) => {
    const entry = entries[0];
    if (entry.intersectionRatio === 0) {
      stepsArmed = true;
      resetSteps();
      return;
    }
    if (stepsArmed && entry.intersectionRatio >= 0.2) {
      stepsArmed = false;
      playSteps();
    }
  }, { threshold: [0, 0.2] });
  stepObserver.observe(steps);
}

const copy = document.getElementById("copy-bib");
copy.addEventListener("click", async () => {
  const text = document.getElementById("bibtex").innerText;
  try {
    await navigator.clipboard.writeText(text);
    copy.textContent = "Copied";
  } catch {
    copy.textContent = "Select to copy";
  }
  setTimeout(() => {
    copy.textContent = "Copy";
  }, 1600);
});
