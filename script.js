// =====================================================================
// MENU – edytuj tę listę, aby zmienić ofertę.
//  base:   "red" (sos pomidorowy) | "white" (biała) | "pistachio"
//  cheese: czy rysować ser na ilustracji
//  top:    dodatki na ilustracji [nazwa, ilość]
//  photo:  (opcjonalnie) ścieżka do prawdziwego zdjęcia, np. "img/margherita.jpg".
//          Gdy brak zdjęcia lub plik nie istnieje, pokazuje się ilustracja.
// =====================================================================
const PIZZAS = [
  { name: "Margherita", price: 29, cat: "klasyczne", base: "red", cheese: true, top: [["basil", 5]], desc: "Sos pomidorowy, fior di latte, bazylia, oliwa extra vergine." },
  { name: "Marinara", price: 25, cat: ["klasyczne", "wege"], base: "red", cheese: false, top: [["herb", 36]], desc: "Sos pomidorowy, czosnek, oregano, oliwa. Bez sera." },
  { name: "Napoli", price: 34, cat: "klasyczne", base: "red", cheese: true, top: [["anchovy", 6], ["caper", 12], ["olive", 5]], desc: "Sos pomidorowy, mozzarella, anchois, kapary, oliwki." },
  { name: "Quattro Formaggi", price: 39, cat: ["klasyczne", "wege"], base: "white", cheese: true, top: [["gorgonzola", 9], ["herb", 14]], desc: "Mozzarella, gorgonzola, parmezan, scamorza." },
  { name: "Diavola", price: 37, cat: "mięsne", base: "red", cheese: true, top: [["salami", 9], ["chili", 9]], desc: "Sos pomidorowy, mozzarella, ostre salami, papryczki chili." },
  { name: "Prosciutto e Funghi", price: 38, cat: "mięsne", base: "red", cheese: true, top: [["ham", 5], ["mushroom", 6], ["arugula", 7]], desc: "Mozzarella, szynka parmeńska, pieczarki, rukola." },
  { name: "Capricciosa", price: 38, cat: "mięsne", base: "red", cheese: true, top: [["ham", 3], ["mushroom", 4], ["artichoke", 4], ["olive", 5]], desc: "Mozzarella, szynka, pieczarki, karczochy, oliwki." },
  { name: "Salsiccia", price: 40, cat: "mięsne", base: "red", cheese: true, top: [["sausage", 10], ["onion", 6], ["herb", 16]], desc: "Mozzarella, włoska kiełbasa, cebula karmelizowana, rozmaryn." },
  { name: "Ortolana", price: 35, cat: "wege", base: "red", cheese: true, top: [["zucchini", 6], ["eggplant", 5], ["tomato", 5], ["basil", 4]], desc: "Mozzarella, cukinia, bakłażan, papryka, pomidorki, bazylia." },
  { name: "Pistacchio", price: 42, cat: "wege", base: "pistachio", cheese: true, top: [["burrata", 1], ["pistachio", 22]], desc: "Krem pistacjowy, mozzarella, burrata, płatki pistacji." },
];

const OPENING_HOURS = {
  0: [12, 21], 1: [12, 22], 2: [12, 22], 3: [12, 22],
  4: [12, 22], 5: [12, 23], 6: [12, 23],
}; // klucz: dzień tygodnia (0 = niedziela), wartość: [otwarcie, zamknięcie]

const TAG_LABELS = { klasyczne: "Klasyczna", "mięsne": "Mięsna", wege: "Wege" };

// ---------------------------------------------------------------------
// Ilustracje pizz (SVG generowane z danych powyżej)
// ---------------------------------------------------------------------
function hash(str) {
  let h = 2166136261;
  for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function rng(seed) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const g = (x, y, r, inner) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(0)})">${inner}</g>`;
const TOPPINGS = {
  salami:    (x, y, r) => g(x, y, r, `<circle r="10" fill="#b5301f" stroke="#8c2012" stroke-width="1.5"/><circle cx="-3" cy="-3" r="1.4" fill="#f2c0b0"/><circle cx="3.5" cy="2" r="1.4" fill="#f2c0b0"/><circle cx="-2" cy="4" r="1.2" fill="#f2c0b0"/>`),
  basil:     (x, y, r) => g(x, y, r, `<path d="M0-11C9-9 9 7 0 12C-9 7-9-9 0-11Z" fill="#2f8a3e"/><path d="M0-9V10" stroke="#1f6a2b" stroke-width="1.2"/>`),
  mushroom:  (x, y, r) => g(x, y, r, `<path d="M-9 2C-9-9 9-9 9 2Z" fill="#e6d3b3" stroke="#b99a6b" stroke-width="1.2"/><rect x="-3" y="2" width="6" height="7" rx="2" fill="#efe1c6" stroke="#b99a6b"/>`),
  olive:     (x, y, r) => g(x, y, r, `<circle r="6" fill="#2b2b2b"/><circle r="2.4" fill="#d23b24"/>`),
  chili:     (x, y, r) => g(x, y, r, `<path d="M-8 0C-4-5 5-4 9 2C4 2-3 4-8 0Z" fill="#e0301e"/>`),
  ham:       (x, y, r) => g(x, y, r, `<path d="M-11-5C-4-9 6-8 11-3C9 5 0 9-9 6C-12 3-12-2-11-5Z" fill="#eaa3a0" stroke="#d27f7c" stroke-width="1.2"/>`),
  arugula:   (x, y, r) => g(x, y, r, `<path d="M0 0C-4-8-8-8-10-4C-6-3-3 0 0 0ZM0 0C2-9 8-9 10-5C6-3 3 0 0 0Z" fill="#4b9a3b"/>`),
  gorgonzola:(x, y, r) => g(x, y, r, `<circle r="5" fill="#e9e6d8" stroke="#8fa3b5" stroke-width="1.5"/><circle cx="1" cy="1" r="1.3" fill="#6f8aa3"/>`),
  anchovy:   (x, y, r) => g(x, y, r, `<path d="M-11 0C-5-4 5-4 11 0C5 4-5 4-11 0Z" fill="#7a4a2a"/>`),
  caper:     (x, y, r) => g(x, y, r, `<circle r="2.6" fill="#5c7f32"/>`),
  herb:      (x, y, r) => g(x, y, r, `<rect x="-2.5" y="-.8" width="5" height="1.6" rx=".8" fill="#2f6b2f"/>`),
  artichoke: (x, y, r) => g(x, y, r, `<path d="M0-9C8-6 9 4 0 9C-9 4-8-6 0-9Z" fill="#9aa55a" stroke="#6f7a3a" stroke-width="1.2"/>`),
  sausage:   (x, y, r) => g(x, y, r, `<circle r="6.5" fill="#8a4a2d"/><circle cx="-2" cy="-2" r="1.2" fill="#c98a63"/><circle cx="2" cy="2" r="1.2" fill="#c98a63"/>`),
  onion:     (x, y, r) => g(x, y, r, `<path d="M-9 0A9 9 0 0 1 9 0" fill="none" stroke="#c78fc0" stroke-width="2.2" stroke-linecap="round"/>`),
  zucchini:  (x, y, r) => g(x, y, r, `<circle r="7" fill="#6aa84f" stroke="#3f7a2e" stroke-width="1.6"/><circle r="3.5" fill="#cde3a0"/>`),
  eggplant:  (x, y, r) => g(x, y, r, `<circle r="7" fill="#5a3a6e"/><circle r="4.2" fill="#cdb9d6"/>`),
  tomato:    (x, y, r) => g(x, y, r, `<circle r="6.5" fill="#e23d28"/><circle cx="-2" cy="-2" r="1.8" fill="#ff9a86"/>`),
  pistachio: (x, y, r) => g(x, y, r, `<ellipse rx="3.2" ry="2.2" fill="#7fb14a"/>`),
  burrata:   (x, y, r) => g(x, y, r, `<circle r="17" fill="#fffaf0" stroke="#efe2c4" stroke-width="2"/><circle cx="-5" cy="-5" r="5" fill="#fff"/>`),
};
const SAUCE = { red: "#d23b24", white: "#f6e7c1", pistachio: "#b9c97a" };

function pizzaSVG(p) {
  const rand = rng(hash(p.name));
  const place = (maxR) => {
    const a = rand() * Math.PI * 2, d = Math.sqrt(rand()) * maxR;
    return [100 + Math.cos(a) * d, 100 + Math.sin(a) * d, rand() * 360];
  };
  let s = `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Ilustracja pizzy ${p.name}">`;
  s += `<circle cx="100" cy="100" r="98" fill="#d99a4a"/><circle cx="100" cy="100" r="94" fill="#ebb869"/>`;
  for (let i = 0; i < 18; i++) {
    const a = rand() * Math.PI * 2, d = 87 + rand() * 6;
    s += `<circle cx="${(100 + Math.cos(a) * d).toFixed(1)}" cy="${(100 + Math.sin(a) * d).toFixed(1)}" r="${(2 + rand() * 2.5).toFixed(1)}" fill="#7a3f14" opacity=".35"/>`;
  }
  s += `<circle cx="100" cy="100" r="80" fill="${SAUCE[p.base] || SAUCE.red}"/>`;
  if (p.cheese) {
    for (let i = 0; i < 12; i++) {
      const [x, y] = place(66);
      s += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(10 + rand() * 6).toFixed(1)}" ry="${(8 + rand() * 5).toFixed(1)}" fill="#fbebc3" stroke="#f0d58f" stroke-width="1.2" opacity=".93"/>`;
    }
  }
  p.top.forEach(([type, count]) => {
    const draw = TOPPINGS[type];
    const maxR = type === "burrata" ? 22 : 66;
    for (let i = 0; i < count; i++) { const [x, y, r] = place(maxR); s += draw(x, y, r); }
  });
  return s + `</svg>`;
}

// ---------------------------------------------------------------------
// Pojawianie się elementów przy przewijaniu
// ---------------------------------------------------------------------
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const io = !reduceMotion && "IntersectionObserver" in window
  ? new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        e.target.classList.add("in");
        // po zakończeniu animacji zdejmujemy klasy, by nie kolidowały z hoverem
        setTimeout(() => e.target.classList.remove("reveal", "in"), 1300);
      });
    }, { threshold: 0.12 })
  : null;

function reveal(el, delay = 0) {
  if (!io) return;
  el.classList.add("reveal");
  el.style.setProperty("--d", delay + "ms");
  io.observe(el);
}

// ---------------------------------------------------------------------
// Menu
// ---------------------------------------------------------------------
function buildCard(p, i) {
  const card = document.createElement("article");
  card.className = "pizza";

  const media = document.createElement("div");
  media.className = "pizza-media";
  const fallback = () => { media.innerHTML = pizzaSVG(p); };
  if (p.photo) {
    const img = new Image();
    img.alt = p.name;
    img.loading = "lazy";
    img.onerror = fallback;
    img.src = p.photo;
    media.appendChild(img);
  } else {
    fallback();
  }

  const body = document.createElement("div");
  body.className = "pizza-body";
  const head = document.createElement("div");
  head.className = "pizza-head";
  const name = document.createElement("h3");
  name.textContent = p.name;
  const price = document.createElement("span");
  price.className = "price";
  price.textContent = p.price + " zł";
  head.append(name, price);

  const desc = document.createElement("p");
  desc.textContent = p.desc;
  const tag = document.createElement("span");
  tag.className = "tag";
  tag.textContent = TAG_LABELS[[].concat(p.cat).slice(-1)[0]];

  body.append(head, desc, tag);
  card.append(media, body);
  reveal(card, (i % 4) * 90);
  return card;
}

function renderMenu(filter = "all") {
  const grid = document.getElementById("menu-grid");
  grid.innerHTML = "";
  PIZZAS.filter(p => filter === "all" || [].concat(p.cat).includes(filter))
    .forEach((p, i) => grid.appendChild(buildCard(p, i)));
}

function setupTabs() {
  const tabs = document.querySelectorAll(".tab");
  tabs.forEach(tab => tab.addEventListener("click", () => {
    tabs.forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    renderMenu(tab.dataset.cat);
  }));
}

// ---------------------------------------------------------------------
// Nawigacja, nagłówek, motywy
// ---------------------------------------------------------------------
function setupNav() {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("nav");
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  }));
}

function setupThemes() {
  const buttons = document.querySelectorAll("[data-theme-set]");
  const mark = () => buttons.forEach(b =>
    b.setAttribute("aria-pressed", String(b.dataset.themeSet === document.documentElement.dataset.theme)));
  buttons.forEach(b => b.addEventListener("click", () => {
    document.documentElement.dataset.theme = b.dataset.themeSet;
    try { localStorage.setItem("fiamma-theme", b.dataset.themeSet); } catch (e) {}
    mark();
  }));
  mark();
}

function setupScroll() {
  const header = document.getElementById("header");
  const art = document.getElementById("hero-art");
  let ticking = false;
  const update = () => {
    const y = window.scrollY;
    header.classList.toggle("scrolled", y > 24);
    if (!reduceMotion && y < 900) art.style.transform = `translateY(${(y * 0.12).toFixed(1)}px)`;
    ticking = false;
  };
  window.addEventListener("scroll", () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  update();
}

// ---------------------------------------------------------------------
// Status „otwarte / zamknięte”
// ---------------------------------------------------------------------
function updateStatus() {
  const now = new Date();
  const [open, close] = OPENING_HOURS[now.getDay()];
  const hour = now.getHours() + now.getMinutes() / 60;
  const isOpen = hour >= open && hour < close;
  const el = document.getElementById("status");
  el.className = "status " + (isOpen ? "open" : "closed");
  el.textContent = isOpen
    ? `Otwarte teraz – do ${close}:00`
    : "Teraz zamknięte – zapraszamy w godzinach otwarcia";

  document.querySelectorAll("#hours tr").forEach(row => {
    row.classList.toggle("today", Number(row.dataset.day) === now.getDay());
  });
}

// ---------------------------------------------------------------------
// Start
// ---------------------------------------------------------------------
document.getElementById("year").textContent = new Date().getFullYear();
document.getElementById("hero-art").innerHTML = pizzaSVG({
  name: "Fiamma", base: "red", cheese: true,
  top: [["salami", 8], ["mushroom", 5], ["olive", 6], ["basil", 9]],
});
renderMenu();
setupTabs();
setupNav();
setupThemes();
setupScroll();
updateStatus();
setInterval(updateStatus, 60_000);

document.querySelectorAll(".section h2, .feature, .card, .facts li, .about-text, .note")
  .forEach((el, i) => reveal(el, (i % 4) * 90));
