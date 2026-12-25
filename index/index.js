const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

/* ---------- 1. Seamless left-to-right announcement bar ---------- */
const track = document.querySelector(".marquee-track");
const group = track.querySelector(".marquee-group");
const itemHTML = group.innerHTML;
const SPEED = 60; // pixels per second (higher = faster)

function buildMarquee() {
  track.querySelectorAll(".marquee-group:not(:first-child)").forEach((el) => el.remove());

  // Repeat the message until one group is wider than the screen
  group.innerHTML = itemHTML;
  const copies = Math.ceil(window.innerWidth / group.offsetWidth) || 1;
  group.innerHTML = itemHTML.repeat(copies);

  // A second identical group makes the loop invisible
  track.appendChild(group.cloneNode(true));
  track.style.setProperty("--duration", `${group.offsetWidth / SPEED}s`);
}

buildMarquee();
document.fonts.ready.then(buildMarquee);

let resizeTimer;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(buildMarquee, 200);
});

/* ---------- 2. Cans drift gently with the mouse ---------- */
const hero = document.querySelector(".hero");
const slots = document.querySelectorAll(".can-slot");

function moveCans(x, y) {
  slots.forEach((slot) => {
    const depth = Number(slot.dataset.depth);
    slot.style.setProperty("--px", `${x * depth}px`);
    slot.style.setProperty("--py", `${y * depth}px`);
  });
}

hero.addEventListener("pointermove", (event) => {
  if (event.pointerType !== "mouse" || reduceMotion.matches) return;
  const box = hero.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width - 0.5;  // -0.5 to 0.5
  const y = (event.clientY - box.top) / box.height - 0.5;
  moveCans(x * 2, y * 2);
});

hero.addEventListener("pointerleave", () => moveCans(0, 0));

/* ---------- 3. Mobile menu ---------- */
const menuButton = document.querySelector(".menu-btn");
const nav = document.querySelector(".nav");

function setMenu(open) {
  nav.classList.toggle("open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

menuButton.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.addEventListener("click", () => setMenu(false));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMenu(false);
});

/* ---------- 4. Most wanted: 16 flavors ----------
   ADD YOUR PICTURES HERE: put the file path inside image: "", for example
   image: "images/products/electric-orchard.png"
   Use upright, transparent, tightly cropped PNGs.
   While image is empty, a placeholder can is shown. */

const PRODUCTS = [
  { name: "Electric Orchard",  price: 9.99, skin: "marble",  image: "boost blend.png" },
  { name: "Midnight Cherry",   price: 9.99, skin: "white",   image: "classic charge.png" },
  { name: "Pineapple Passion", price: 9.99, skin: "stripes", image: "pineapple passion.png" },
  { name: "Arctic Mint",       price: 9.99, skin: "silver",  image: "zero sugar.png" },
  { name: "Black Grape",       price: 9.99, skin: "black",   image: "black grape.png" },
  { name: "Mango Rush",        price: 9.99, skin: "marble",  image: "mango rush.png" },
  { name: "Lime Voltage",      price: 9.99, skin: "white",   image: "lime voltage.png" },
  { name: "Blue Raspberry",    price: 9.99, skin: "stripes", image: "blue raspberry.png" },
  { name: "Watermelon Wave",   price: 9.99, skin: "silver",  image: "watermelon wave.png" },
  { name: "Peach Surge",       price: 9.99, skin: "black",   image: "peach surge.png" },
  { name: "Citrus Storm",      price: 9.99, skin: "marble",  image: "citrus storm.png" },
  { name: "Wild Berry",        price: 9.99, skin: "white",   image: "wild berry.png" },
  { name: "Coconut Frost",     price: 9.99, skin: "stripes", image: "coconut frost.png" },
  { name: "Green Apple",       price: 9.99, skin: "silver",  image: "green apple.png" },
  { name: "Guava Glow",        price: 9.99, skin: "black",   image: "guava glow.png" },
  { name: "Cola Charge",       price: 9.99, skin: "marble",  image: "cola charge.png" },
];

const list = document.querySelector(".product-list");

list.innerHTML = PRODUCTS.map(({ name, price, skin, image }) => `
  <li class="product">
    <div class="product-can">
      ${image
        ? `<img class="can-img" src="${image}" alt="${name} can" loading="lazy">`
        : `<div class="can can-${skin}" role="img" aria-label="${name} can"><span class="can-brand">ONYX</span></div>`}
    </div>
    <h3>${name}</h3>
    <p>$${price.toFixed(2)}</p>
  </li>`).join("");

/* ---------- 5. Slider arrows ---------- */
const arrows = document.querySelectorAll(".slider-controls button");

function updateArrows() {
  const end = list.scrollWidth - list.clientWidth;
  arrows[0].disabled = list.scrollLeft <= 2;
  arrows[1].disabled = list.scrollLeft >= end - 2;
}

arrows.forEach((button) => {
  button.addEventListener("click", () => {
    list.scrollBy({ left: Number(button.dataset.dir) * list.clientWidth * 0.8, behavior: "smooth" });
  });
});
list.addEventListener("scroll", updateArrows, { passive: true });
window.addEventListener("resize", updateArrows);
updateArrows();

/* ---------- 6. Formula cans enter from the left on scroll ---------- */
const formulaGrid = document.querySelector(".formula-grid");

if (!reduceMotion.matches && "IntersectionObserver" in window) {
  formulaGrid.classList.add("animate");
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    formulaGrid.classList.add("in-view");
    observer.disconnect();
  }, { threshold: 0.4 });
  observer.observe(formulaGrid);
}
