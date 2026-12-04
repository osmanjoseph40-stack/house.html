// Product catalogue. To use real photos, add an image path to any product,
// e.g. image: "images/mug.jpg", otherwise a coloured placeholder is shown.
const PRODUCTS = [
  { id: 1, name: "Stoneware Mug", category: "Kitchen", price: 18, hue: 24, featured: true, description: "Hand-glazed, holds 350ml. Dishwasher safe." },
  { id: 2, name: "Linen Tea Towel Set", category: "Kitchen", price: 22, hue: 140, featured: false, description: "Set of three, stonewashed for softness." },
  { id: 3, name: "Oak Serving Board", category: "Kitchen", price: 45, hue: 32, featured: true, description: "Solid oak, finished with food-safe oil." },
  { id: 4, name: "Cast Iron Skillet", category: "Kitchen", price: 58, hue: 210, featured: false, description: "Pre-seasoned 26cm pan for every hob." },
  { id: 5, name: "Wool Throw Blanket", category: "Living", price: 89, hue: 10, featured: true, description: "Merino blend, 130 x 170cm." },
  { id: 6, name: "Ceramic Table Lamp", category: "Living", price: 120, hue: 45, featured: false, description: "Warm textured base with a linen shade." },
  { id: 7, name: "Rattan Basket", category: "Living", price: 34, hue: 38, featured: false, description: "Handwoven storage for blankets or toys." },
  { id: 8, name: "Soy Wax Candle", category: "Living", price: 26, hue: 330, featured: true, description: "Fig & cedar scent, 45 hour burn time." },
  { id: 9, name: "Cotton Bath Towel", category: "Bath", price: 29, hue: 190, featured: false, description: "600gsm Turkish cotton, quick drying." },
  { id: 10, name: "Marble Soap Dish", category: "Bath", price: 19, hue: 260, featured: false, description: "Polished marble with drainage grooves." },
  { id: 11, name: "Bamboo Bath Mat", category: "Bath", price: 38, hue: 90, featured: false, description: "Slatted, water resistant and fold-away." },
  { id: 12, name: "Terracotta Planter", category: "Garden", price: 32, hue: 16, featured: false, description: "Unglazed 20cm pot with indoor saucer." },
  { id: 13, name: "Brass Watering Can", category: "Garden", price: 64, hue: 50, featured: true, description: "Long spout for precise watering." },
  { id: 14, name: "Herb Seed Kit", category: "Garden", price: 15, hue: 110, featured: false, description: "Basil, thyme, parsley and chives." }
];

const CATEGORIES = [...new Set(PRODUCTS.map(p => p.category))];

function formatPrice(n) {
  return "$" + n.toFixed(2);
}

// Builds the image area for a product card (real image or placeholder).
function productMedia(p) {
  if (p.image) {
    return `<img src="${p.image}" alt="${p.name}" loading="lazy">`;
  }
  return `<div class="placeholder" style="--h:${p.hue}" aria-hidden="true">${p.name.charAt(0)}</div>`;
}

function productCard(p) {
  return `
    <article class="card">
      <div class="card-media">${productMedia(p)}</div>
      <div class="card-body">
        <p class="card-cat">${p.category}</p>
        <h3 class="card-title">${p.name}</h3>
        <p class="card-desc">${p.description}</p>
        <div class="card-foot">
          <span class="price">${formatPrice(p.price)}</span>
          <button class="btn btn-small" data-add="${p.id}">Add to cart</button>
        </div>
      </div>
    </article>
  `;
}
document.addEventListener("DOMContentLoaded", () => {
  const featured = document.getElementById("featured-grid");
  featured.innerHTML = PRODUCTS
    .filter(p => p.featured)
    .slice(0, 4)
    .map(productCard)
    .join("");

  const cats = document.getElementById("category-grid");
  cats.innerHTML = CATEGORIES.map(cat => {
    const sample = PRODUCTS.find(p => p.category === cat);
    const count = PRODUCTS.filter(p => p.category === cat).length;
    return `
      <a class="category" href="shop.html?category=${encodeURIComponent(cat)}" style="--h:${sample.hue}">
        <span class="category-name">${cat}</span>
        <span class="category-count">${count} items</span>
      </a>
    `;
  }).join("");
});
document.addEventListener("DOMContentLoaded", () => {
  const grid = document.getElementById("product-grid");
  const search = document.getElementById("search");
  const sort = document.getElementById("sort");
  const filters = document.getElementById("filters");
  const resultCount = document.getElementById("result-count");

  // Start with the category from the URL, e.g. shop.html?category=Kitchen
  const params = new URLSearchParams(location.search);
  let activeCategory = CATEGORIES.includes(params.get("category"))
    ? params.get("category")
    : "All";

  filters.innerHTML = ["All", ...CATEGORIES].map(cat =>
    `<button class="chip" data-category="${cat}">${cat}</button>`
  ).join("");

  function render() {
    const term = search.value.trim().toLowerCase();
    let list = PRODUCTS.filter(p =>
      (activeCategory === "All" || p.category === activeCategory) &&
      (p.name.toLowerCase().includes(term) || p.description.toLowerCase().includes(term))
    );

    const sorters = {
      featured: (a, b) => (b.featured - a.featured) || (a.id - b.id),
      "price-asc": (a, b) => a.price - b.price,
      "price-desc": (a, b) => b.price - a.price,
      name: (a, b) => a.name.localeCompare(b.name),
    };

    list.sort(sorters[sort.value]);

    filters.querySelectorAll(".chip").forEach(chip => {
      chip.classList.toggle("active", chip.dataset.category === activeCategory);
    });

    resultCount.textContent = `${list.length} ${list.length === 1 ? "item" : "items"}`;
    grid.innerHTML = list.length
      ? list.map(productCard).join("")
      : `<p class="no-results">No products match your search.</p>`;
  }

  filters.addEventListener("click", e => {
    const chip = e.target.closest("[data-category]");
    if (!chip) return;
    activeCategory = chip.dataset.category;
    const url = new URL(location);
    if (activeCategory === "All") url.searchParams.delete("category");
    else url.searchParams.set("category", activeCategory);
    history.replaceState(null, "", url);
    render();
  });

  search.addEventListener("input", render);
  sort.addEventListener("change", render);

  render();
});
// Shared cart logic: stored in localStorage so it persists across pages.
const CART_KEY = "ember-oak-cart";

const Cart = {
  items() {
    try { return JSON.parse(localStorage.getItem(CART_KEY)) || {}; }
    catch { return {}; }
  },
  save(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    renderCart();
  },
  add(id) {
    const items = this.items();
    items[id] = (items[id] || 0) + 1;
    this.save(items);
  },
  setQty(id, qty) {
    const items = this.items();
    if (qty <= 0) delete items[id];
    else items[id] = qty;
    this.save(items);
  },
  count() {
    return Object.values(this.items()).reduce((a, b) => a + b, 0);
  },
};

function renderCart() {
  const items = Cart.items();
  document.querySelectorAll("[data-cart-count]").forEach(el => {
    el.textContent = Cart.count();
  });

  const list = document.getElementById("cart-items");
  const totalEl = document.getElementById("cart-total");
  if (!list) return;

  const entries = Object.entries(items)
    .map(([id, qty]) => ({ product: PRODUCTS.find(p => p.id === Number(id)), qty }))
    .filter(e => e.product);

  if (entries.length === 0) {
    list.innerHTML = '<p class="cart-empty">Your cart is empty.</p>';
    totalEl.textContent = formatPrice(0);
    return;
  }

  list.innerHTML = entries.map(({ product: p, qty }) => `
    <li class="cart-item">
      <div class="cart-thumb">${productMedia(p)}</div>
      <div class="cart-info">
        <strong>${p.name}</strong>
        <span>${formatPrice(p.price)}</span>
      </div>
      <div class="qty">
        <button aria-label="Decrease" data-qty="${p.id}" data-delta="-1">-</button>
        <span>${qty}</span>
        <button aria-label="Increase" data-qty="${p.id}" data-delta="1">+</button>
      </div>
    </li>
  `).join("");

  const total = entries.reduce((sum, e) => sum + e.product.price * e.qty, 0);
  totalEl.textContent = formatPrice(total);
}

function toast(message) {
  let el = document.querySelector(".toast");
  if (!el) {
    el = document.createElement("div");
    el.className = "toast";
    el.setAttribute("role", "status");
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove("show"), 1800);
}

document.addEventListener("click", e => {
  const add = e.target.closest("[data-add]");
  if (add) {
    const p = PRODUCTS.find(prod => prod.id === Number(add.dataset.add));
    if (!p) return;
    Cart.add(p.id);
    toast(`${p.name} added to cart`);
    return;
  }

  const qtyBtn = e.target.closest("[data-qty]");
  if (qtyBtn) {
    const id = Number(qtyBtn.dataset.qty);
    const current = Cart.items()[id] || 0;
    Cart.setQty(id, current + Number(qtyBtn.dataset.delta));
    return;
  }

  if (e.target.closest("[data-cart-open]")) openCart(true);
  if (e.target.closest("[data-cart-close]")) openCart(false);

  if (e.target.closest("[data-checkout]")) {
    if (Cart.count() === 0) return toast("Your cart is empty");
    localStorage.removeItem(CART_KEY);
    renderCart();
    openCart(false);
    toast("Thanks! Your order has been placed.");
  }

  if (e.target.closest(".nav-toggle")) {
    document.querySelector(".nav-links").classList.toggle("open");
  }
});

document.addEventListener("keydown", e => {
  if (e.key === "Escape") openCart(false);
});

function openCart(open) {
  document.body.classList.toggle("cart-open", open);
  document.getElementById("cart").setAttribute("aria-hidden", String(!open));
}

// Keep the count in sync if the cart changes in another tab.
window.addEventListener("storage", e => {
  if (e.key === CART_KEY) renderCart();
});

document.addEventListener("DOMContentLoaded", () => {
  renderCart();
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
});
