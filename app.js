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

const tabs = [...document.querySelectorAll(".tabs button")];
const panels = {
  qwen: document.getElementById("table-qwen"),
  llava: document.getElementById("table-llava"),
};

for (const tab of tabs) {
  tab.addEventListener("click", () => {
    const key = tab.dataset.model;
    for (const button of tabs) {
      const on = button === tab;
      button.setAttribute("aria-selected", on ? "true" : "false");
    }
    for (const [name, panel] of Object.entries(panels)) {
      panel.hidden = name !== key;
    }
  });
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
