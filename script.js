const phrases = [
  "Mi luz", "Mi reflejo", "Gracias", "Carino", "Amanecer", "Brillas", "Mi amor", "Mi paz",
  "Siempre juntos", "Contigo", "Mi fortuna", "Eres todo", "Universo", "Alegria", "Magia",
  "Dulzura", "Mi cielo", "Mi vida", "Mi calma", "Abrazos", "Suenos", "Esperanza", "Pasion",
  "Felicidad", "Mi estrella", "Amor eterno", "Libertad", "Mi razon", "Noche contigo",
  "Mi destino", "Recuerdos", "Te amo", "Eternidad", "Mi paraiso", "Sonrisas", "Mi mundo",
  "Inspiracion", "Reina", "Mi ternura", "Brillo", "Mi refugio", "Mi tesoro", "Mi suerte",
  "Mi sueno", "Serenidad", "Tu risa", "Latidos", "Mi cancion", "Mi universo", "Solo tu",
  "Besitos", "Mi primavera", "Dulce amor", "Mi hogar", "Tu mirada", "Mi alegria", "Te adoro"
];

const icons = ["\u2665", "\u2726", "\u2727", "\u2765", "\u273a", "\u273f", "\u266b", "\u25c6", "\u263e", "\u2600"];
const colors = ["#fff7df", "#ff4da6", "#ffd45c", "#ff7248", "#f05cff", "#72fff0", "#98ff88"];

const stage = document.getElementById("stage");
const sphere = document.getElementById("sphere");
const intro = document.getElementById("intro");
const startBtn = document.getElementById("startBtn");
const playBtn = document.getElementById("playBtn");
const zoom = document.getElementById("zoom");
const zoomLabel = document.getElementById("zoomLabel");
const zoomBurst = document.getElementById("zoomBurst");

let paused = false;
let currentZoom = 1;
let lastPinchDistance = 0;
let zoomEffectTimer = 0;
let tiltTimer = 0;

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function buildSphere() {
  const isMobile = window.innerWidth < 700;
  const total = isMobile ? 135 : 210;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const radius = Math.min(window.innerWidth, window.innerHeight) * (isMobile ? 0.6 : 0.56);
  const wideBoost = window.innerWidth > 760 ? 1.18 : 1;

  sphere.innerHTML = "";

  for (let i = 0; i < total; i++) {
    const y = 1 - (i / (total - 1)) * 2;
    const circle = Math.sqrt(1 - y * y);
    const theta = goldenAngle * i;
    const x = Math.cos(theta) * circle;
    const z = Math.sin(theta) * circle;
    const depth = (z + 1) / 2;
    const phrase = phrases[i % phrases.length];
    const icon = icons[i % icons.length];
    const word = document.createElement("span");
    const isBig = i % (isMobile ? 23 : 19) === 0;
    const size = isBig ? 30 + depth * 14 : 12 + depth * (isMobile ? 8 : 11);
    const spread = radius * wideBoost;

    word.className = `word${isBig ? " big" : ""}`;
    word.textContent = `${icon} ${phrase}`;
    word.style.setProperty("--x", `${x * spread}px`);
    word.style.setProperty("--y", `${y * spread * 0.86}px`);
    word.style.setProperty("--z", `${z * spread}px`);
    word.style.setProperty("--size", `${size}px`);
    word.style.setProperty("--spin", `${theta}rad`);
    word.style.setProperty("--color", colors[i % colors.length]);
    word.style.setProperty("--opacity", `${0.42 + depth * 0.58}`);
    word.style.setProperty("--blur", `${isMobile ? 0 : (1 - depth) * 0.7}px`);
    word.style.setProperty("--shine", `${0.9 + depth * 0.7}`);
    word.style.setProperty("--speed", `${1.2 + (i % 11) * 0.18}s`);
    word.style.zIndex = String(Math.round(depth * 1000));
    sphere.appendChild(word);
  }
}

function pulseZoomEffect() {
  stage.classList.add("zooming");
  zoomBurst.classList.remove("active");
  void zoomBurst.offsetWidth;
  zoomBurst.classList.add("active");

  clearTimeout(zoomEffectTimer);
  zoomEffectTimer = setTimeout(() => {
    stage.classList.remove("zooming");
    zoomBurst.classList.remove("active");
  }, 380);
}

function setZoom(value, withEffect = true) {
  currentZoom = clamp(Number(value), Number(zoom.min), Number(zoom.max));
  stage.style.setProperty("--zoom", currentZoom);
  zoom.value = String(currentZoom);
  zoomLabel.textContent = `${Math.round(currentZoom * 100)}%`;

  if (withEffect && stage.classList.contains("started")) {
    pulseZoomEffect();
  }
}

function pointerTilt(event) {
  if (!stage.classList.contains("started")) return;
  if (window.innerWidth < 700) return;
  const x = (event.clientX / window.innerWidth - 0.5) * 16;
  const y = (event.clientY / window.innerHeight - 0.5) * -12;
  stage.style.setProperty("--tilt-y", `${x}deg`);
  stage.style.setProperty("--tilt-x", `${y}deg`);
}

function distanceBetweenTouches(touches) {
  const dx = touches[0].clientX - touches[1].clientX;
  const dy = touches[0].clientY - touches[1].clientY;
  return Math.hypot(dx, dy);
}

startBtn.addEventListener("click", () => {
  intro.classList.add("hidden");
  stage.classList.add("started");
  setZoom(0.9, false);
  setTimeout(() => setZoom(1.12, true), 260);
});

playBtn.addEventListener("click", () => {
  paused = !paused;
  stage.classList.toggle("paused", paused);
  playBtn.textContent = paused ? "\u25b6" : "II";
});

zoom.addEventListener("input", (event) => {
  setZoom(event.target.value);
});

stage.addEventListener("wheel", (event) => {
  if (!stage.classList.contains("started")) return;
  event.preventDefault();
  const direction = event.deltaY < 0 ? 0.09 : -0.09;
  setZoom(currentZoom + direction);
}, { passive: false });

stage.addEventListener("mousemove", (event) => {
  if (tiltTimer) return;
  tiltTimer = requestAnimationFrame(() => {
    pointerTilt(event);
    tiltTimer = 0;
  });
});

stage.addEventListener("touchstart", (event) => {
  if (event.touches.length === 2) {
    lastPinchDistance = distanceBetweenTouches(event.touches);
  }
}, { passive: false });

stage.addEventListener("touchmove", (event) => {
  if (!stage.classList.contains("started")) return;
  event.preventDefault();

  if (event.touches.length === 2) {
    const distance = distanceBetweenTouches(event.touches);
    const diff = distance - lastPinchDistance;
    lastPinchDistance = distance;
    setZoom(currentZoom + diff / 420);
    return;
  }

  if (event.touches.length === 1) {
    pointerTilt(event.touches[0]);
  }
}, { passive: false });

stage.addEventListener("touchend", () => {
  lastPinchDistance = 0;
});

window.addEventListener("resize", buildSphere);

buildSphere();
setZoom(1, false);
