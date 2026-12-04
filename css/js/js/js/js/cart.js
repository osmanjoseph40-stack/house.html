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