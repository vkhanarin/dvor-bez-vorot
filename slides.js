"use strict";

const slides = Array.from(document.querySelectorAll(".slide"));
const previous = document.querySelector("#previous");
const next = document.querySelector("#next");
const menu = document.querySelector("#contents");
const contentsButton = document.querySelector("#contents-button");
const contentsLinks = document.querySelector("#contents-links");
const progress = document.querySelector("#progress");
const fullscreen = document.querySelector("#fullscreen");
const songButton = document.querySelector("#load-song");
const player = document.querySelector("#song-player");
const markers = [];
const links = [];
let current = 0;

slides.forEach((slide, index) => {
  const marker = document.createElement("button");
  marker.type = "button";
  marker.setAttribute("aria-label", slide.dataset.title);
  marker.title = slide.dataset.title;
  marker.addEventListener("click", () => goTo(index));
  progress.append(marker);
  markers.push(marker);

  const link = document.createElement("a");
  link.href = "#" + slide.id;
  link.textContent = slide.dataset.title;
  link.addEventListener("click", () => menu.close());
  contentsLinks.append(link);
  links.push(link);
});

function goTo(index) {
  const slide = slides[index];
  if (slide) location.hash = slide.id;
}

function render(focusHeading) {
  const matched = slides.findIndex(slide => "#" + slide.id === location.hash);
  current = Math.max(0, matched);
  slides.forEach((slide, index) => {
    const active = index === current;
    slide.hidden = !active;
    markers[index].setAttribute("aria-current", String(active));
    links[index].setAttribute("aria-current", String(active));
  });
  previous.disabled = current === 0;
  next.disabled = current === slides.length - 1;
  if (slides[current].id !== "song" && !player.hidden) closeSong();
  if (focusHeading) {
    window.scrollTo(0, 0);
    slides[current].querySelector("[tabindex='-1']").focus({ preventScroll: true });
  }
}

previous.addEventListener("click", () => goTo(current - 1));
next.addEventListener("click", () => goTo(current + 1));
window.addEventListener("hashchange", () => render(true));
contentsButton.addEventListener("click", () => menu.showModal());
menu.addEventListener("click", event => {
  if (event.target === menu) {
    const area = menu.getBoundingClientRect();
    if (event.clientX < area.left || event.clientX > area.right ||
        event.clientY < area.top || event.clientY > area.bottom) menu.close();
  }
});

document.addEventListener("keydown", event => {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey ||
      menu.open || event.target.closest("input, textarea, select, iframe, [contenteditable]")) return;
  let destination;
  if (event.key === "ArrowRight" || event.key === "PageDown") destination = current + 1;
  if (event.key === "ArrowLeft" || event.key === "PageUp") destination = current - 1;
  if (event.key === "Home") destination = 0;
  if (event.key === "End") destination = slides.length - 1;
  if (destination !== undefined) {
    event.preventDefault();
    goTo(destination);
  }
});

if (!document.fullscreenEnabled) fullscreen.hidden = true;
fullscreen.addEventListener("click", async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    fullscreen.textContent = "Режим недоступен";
  }
});
document.addEventListener("fullscreenchange", () => {
  fullscreen.textContent = document.fullscreenElement ? "Выйти из полноэкранного режима" : "На весь экран";
});

function closeSong() {
  player.replaceChildren();
  player.hidden = true;
  songButton.setAttribute("aria-expanded", "false");
  songButton.textContent = "Включить трек";
}

songButton.addEventListener("click", () => {
  if (!player.hidden) {
    closeSong();
    return;
  }
  const iframe = document.createElement("iframe");
  iframe.src = "https://www.youtube-nocookie.com/embed/jAAvp1X9rhg?autoplay=1";
  iframe.title = "Официальная запись COW на YouTube";
  iframe.allow = "autoplay; encrypted-media; fullscreen";
  iframe.allowFullscreen = true;
  player.append(iframe);
  player.hidden = false;
  songButton.setAttribute("aria-expanded", "true");
  songButton.textContent = "Закрыть плеер";
});

const comparison = document.querySelector("#compare");
const range = document.querySelector("#time-range");
function setDivider() {
  comparison.style.setProperty("--split", range.value + "%");
}
range.addEventListener("input", setDivider);
setDivider();

const modes = document.querySelectorAll(".modes button");
modes.forEach(button => button.addEventListener("click", () => {
  comparison.dataset.mode = button.dataset.mode;
  modes.forEach(mode => mode.setAttribute("aria-pressed", String(mode === button)));
}));

const detailText = {
  bags: "Два рюкзака заменяли ворота, когда во дворе играли в футбол.",
  fence: "Ограда делит площадку: на месте, где когда-то бегали, теперь своя граница.",
  window: "Светящееся окно связывает двор с квартирой из песни."
};
const details = document.querySelectorAll(".detail-controls button");
const detailCopy = document.querySelector("#detail-copy");
const detailHint = detailCopy.textContent;
const visibleDetails = new Set();
details.forEach(button => button.addEventListener("click", () => {
  const name = button.dataset.detail;
  const overlay = document.getElementById("scene-" + name);
  const show = overlay.hidden;
  overlay.hidden = !show;
  button.setAttribute("aria-pressed", String(show));
  if (show) visibleDetails.add(name);
  else visibleDetails.delete(name);
  const latest = Array.from(visibleDetails).at(-1);
  detailCopy.textContent = latest ? detailText[latest] : detailHint;
}));

render(false);
