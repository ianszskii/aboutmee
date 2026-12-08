const PLAYLIST = [
  { title: "Secret Door", file: "music/song1.mp3" },
  { title: "Overdose", file: "music/song2.mp3" },
  { title: "Real Man", file: "music/song3.mp3" },
  { title: "dophamine", file: "music/song4.mp3" },
  { title: "Bloodline", file: "music/song5.mp3" },
];
const PLAY_ON_OPEN = true;
const START_VOLUME = 0.5;

const $ = (id) => document.getElementById(id);
const body = document.body;

let shown = 0,
  ready = false,
  lastT = performance.now();
function tick(now = performance.now()) {
  const dt = Math.min(400, now - lastT) / 16.7;
  lastT = now;
  const goal = ready ? 100 : 88;
  shown += ((goal - shown) * 0.04 + 0.12) * dt;
  shown = Math.min(shown, goal);
  const p = Math.round(shown);
  $("pct").textContent = p;
  $("loader").style.setProperty("--p", p);
  $("bar").style.width = p + "%";
  if (p >= 100) {
    body.classList.add("loaded");
    $("enter").disabled = false;
    return;
  }
  requestAnimationFrame(tick);
}
tick();

// build the lily after the first paint
requestAnimationFrame(() =>
  setTimeout(() => {
    const s = document.createElement("script");
    s.src = "js/flower.js";
    s.onload = s.onerror = () => {
      ready = true;
      body.classList.add("bloom");
    };
    body.appendChild(s);
  }, 60),
);

/* ---------- ABOUT CARD (show / hide) ---------- */
const panel = $("panel");
function updateLayout() {
  const open = !body.classList.contains("closed");
  const wide = innerWidth >= 800;
  window.flowerLayout = {
    // tells the lily how much room the card takes
    left: open && wide ? panel.offsetWidth + 48 : 0,
    bottom: open && !wide ? panel.offsetHeight + 24 : 0,
  };
}
const setOpen = (o) => {
  body.classList.toggle("closed", !o);
  updateLayout();
};
$("panelClose").onclick = () => setOpen(false);
$("panelToggle").onclick = () => setOpen(true);
addEventListener("resize", updateLayout);
if ("ResizeObserver" in window) new ResizeObserver(updateLayout).observe(panel);
updateLayout();

// add the wavy liquid to every skill tile
document
  .querySelectorAll(".skill")
  .forEach((s) =>
    s.prepend(
      Object.assign(document.createElement("div"), { className: "liquid" }),
    ),
  );

/* ---------- SECTIONS ANIMATE IN AS YOU SCROLL ---------- */
const io = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    }),
  { root: document.querySelector(".scroll"), threshold: 0.25 },
);
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

/* ---------- MUSIC ---------- */
const PLAY = '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>';
const PAUSE =
  '<svg viewBox="0 0 24 24"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>';
const playBtn = $("play"),
  mini = $("musicMini"),
  titleEl = $("trackTitle"),
  note = $("musicNote"),
  vol = $("vol");
const audio = new Audio();
let idx = 0,
  userPaused = false;

function load(i) {
  idx = (i + PLAYLIST.length) % PLAYLIST.length;
  audio.src = PLAYLIST[idx].file;
  titleEl.textContent = PLAYLIST[idx].title;
}
const play = () => audio.play().catch(() => {});
function sync() {
  playBtn.innerHTML = mini.innerHTML = audio.paused ? PLAY : PAUSE;
  body.classList.toggle("playing", !audio.paused);
}
audio.volume = vol.value = START_VOLUME;
vol.oninput = () => (audio.volume = vol.value);
playBtn.onclick = mini.onclick = () => {
  if (audio.paused) {
    userPaused = false;
    play();
  } else {
    userPaused = true;
    audio.pause();
  }
};
$("next").onclick = () => {
  load(idx + 1);
  if (!userPaused) play();
};
$("prev").onclick = () => {
  load(idx - 1);
  if (!userPaused) play();
};
audio.addEventListener("play", sync);
audio.addEventListener("pause", sync);
audio.addEventListener("playing", () => (note.textContent = ""));
audio.addEventListener("ended", () => {
  load(idx + 1);
  play();
});
audio.addEventListener(
  "error",
  () =>
    (note.textContent =
      "couldn't find " +
      PLAYLIST[idx].file +
      " - add your song to the music folder and list it in js/main.js"),
);
load(0);
sync();

/* ---------- LILY TILT (mouse only moves the lily, nothing else) ---------- */
const parallax = (window.parallax = { x: 0, y: 0 });
addEventListener("pointermove", (e) => {
  parallax.x = (e.clientX / innerWidth) * 2 - 1;
  parallax.y = (e.clientY / innerHeight) * 2 - 1;
});

/* ---------- ENTER ---------- */
$("enter").onclick = () => {
  body.classList.remove("loading");
  body.classList.add("entered");
  if (PLAY_ON_OPEN) play();
};
