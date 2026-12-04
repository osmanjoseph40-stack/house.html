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