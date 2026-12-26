const CATEGORIES = {
    classic: {label: "Classic Charge", price: 2.49},

    zero: {label: "Zero Sugar",     price: 2.69},

    boost: {label: "Boost Blends", price: 2.99},
};

const PACKS = [ 
    { size: 1, off: 0 }, { size: 6, off: 0.05 }, { size: 12, off: 0.10 }, { size: 24, off: 0.20 } 
];


const BOX = [0.095, 0.958, 0.5];          // most PNGs
const SHORT = [0.122, 0.958, 0.5];
const SMALL = [0.122, 0.9, 0.5];
const TALL = [0.018, 0.982, 0.501];
const PRODUCTS = [
  ["ONYX Energy Red",   "ONYX  RED",         "classic", TALL],   // two spaces in this file name
  ["ONYX Energy Blue",  "ONYX BLUE",         "classic", [0.036, 0.966, 0.5]],
  ["ONYX Energy Silver","ONYX SILVER",       "classic", TALL],
  ["Electric Orchard",  "boost blend",       "boost",   [0.094, 0.958, 0.509]],
  ["Midnight Cherry",   "classic charge",    "classic", BOX],
  ["Arctic Mint",       "zero sugar",        "zero",    SMALL],
  ["Pineapple Passion", "pineapple passion", "boost",   [0.094, 0.958, 0.51]],
  ["Black Grape",       "black grape",       "classic", BOX],
  ["Lime Voltage",      "lime voltage",      "zero",    BOX],
  ["Mango Rush",        "mango rush",        "boost",   BOX],
  ["Blue Raspberry",    "blue raspberry",    "classic", SHORT],
  ["Watermelon Wave",   "watermelon wave",   "zero",    BOX],
  ["Peach Surge",       "peach surge",       "boost",   BOX],
  ["Citrus Storm",      "citrus storm",      "classic", BOX],
  ["Coconut Frost",     "coconut frost",     "zero",    SHORT],
  ["Wild Berry",        "wild berry",        "boost",   BOX],
  ["Green Apple",       "green apple",       "classic", [0.122, 0.899, 0.502]],
  ["Cola Charge",       "cola charge",       "zero",    BOX],
  ["Guava Glow",        "guava glow",        "boost",   SMALL],
].map(([name, file, category, box]) => ({ name, file, category, box, price: CATEGORIES[category].price }));

const $ = (selector) => document.querySelector(selector);
const money = (cents) => `$${(cents / 100).toFixed(2)}`;
const packCents = (price, { size, off }) => Math.round(Math.round(price * 100) * size * (1 - off));

/* ---------- Announcement bar ---------- */
const group = "<div style='display:flex'>" + "<span>Free shipping on orders over $40 ⚡&#xFE0E;</span>".repeat(10) + "</div>";
$(".marquee-track").innerHTML = group + group;

/* ---------- Filter and sort ---------- */
const filterButtons = document.querySelectorAll("[data-filter]");
const sorters = {
  low: (a, b) => a.price - b.price,
  high: (a, b) => b.price - a.price,
  name: (a, b) => a.name.localeCompare(b.name),
};
let filter = CATEGORIES[location.hash.slice(1)] ? location.hash.slice(1) : "all";

function render() {
  const items = PRODUCTS.filter((p) => filter === "all" || p.category === filter);
  const sorter = sorters[$("#sort").value];
  if (sorter) items.sort(sorter);

  $("#grid").innerHTML = items.map(({ name, file, category, box: [t, b, c], price }) => `
    <article class="item">
      <div class="shot" style="--t:${t}; --b:${b}; --c:${c}">
        <img src="../index/${encodeURI(file)}.png" alt="${name} can" loading="lazy">
      </div>
      <h2>${name}</h2>
      <p>${CATEGORIES[category].label}</p>
      <div class="buy">
        <span>${money(price * 100)}</span>
        <button type="button" data-name="${name}" aria-label="Add ${name} to cart">Add to cart</button>
      </div>
    </article>`).join("");

  $("#result-count").textContent = `${items.length} products`;
  filterButtons.forEach((btn) => btn.setAttribute("aria-pressed", String(btn.dataset.filter === filter)));
}

filterButtons.forEach((btn) => btn.addEventListener("click", () => { filter = btn.dataset.filter; render(); }));
$("#sort").addEventListener("change", render);

/* ---------- Cart (resets when the page reloads) ---------- */
const cart = [];
let toastTimer;

$("#grid").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-name]");
  if (!button) return;
  cart.push(PRODUCTS.find((p) => p.name === button.dataset.name));

  const { off } = PACKS.filter((pack) => cart.length >= pack.size).pop();
  const total = Math.round(cart.reduce((sum, p) => sum + Math.round(p.price * 100), 0) * (1 - off));
  const notes = [off ? `${off * 100}% off applied` : "", total > 4000 ? "free shipping" : ""].filter(Boolean);

  $("#cart-count").textContent = cart.length;
  $("#toast").textContent = `${button.dataset.name} added. Total ${money(total)}${notes.length ? ` (${notes.join(", ")})` : ""}`;
  $("#toast").classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("#toast").classList.remove("show"), 2800);
});

/* ---------- Price chart and table ---------- */
const highest = Math.max(...Object.values(CATEGORIES).map((c) => c.price));

$("#chart").innerHTML = PACKS.map((pack) => `
  <div class="group">
    ${Object.entries(CATEGORIES).map(([key, { label, price }]) => {
      const each = price * (1 - pack.off);
      return `<div class="bar ${key}" style="height:${(each / highest) * 90}%" title="${label}: $${each.toFixed(2)} per can"><span>$${each.toFixed(2)}</span></div>`;
    }).join("")}
    <p>${pack.size === 1 ? "1 can" : `${pack.size} cans`}</p>
  </div>`).join("");

$("#price-rows").innerHTML = Object.values(CATEGORIES).map(({ label, price }) =>
  `<tr><th scope="row">${label}</th>${PACKS.map((pack) => `<td>${money(packCents(price, pack))}</td>`).join("")}</tr>`
).join("");

render();

/* ---------- Phone menu ---------- */
const menuButton = $(".menu-btn");
const nav = $("#nav");

function setMenu(open) {
  nav.classList.toggle("open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}
menuButton.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.addEventListener("click", () => setMenu(false));
document.addEventListener("keydown", (event) => { if (event.key === "Escape") setMenu(false); });

/* ---------- Category links in the footer ---------- */
window.addEventListener("hashchange", () => {
  const key = location.hash.slice(1);
  if (!CATEGORIES[key]) return;
  filter = key;
  render();
  $("#shop").scrollIntoView();
});
