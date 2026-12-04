const searchInput = document.querySelector("#resource-search");
const filterButtons = Array.from(document.querySelectorAll(".filter-button"));
const cards = Array.from(document.querySelectorAll(".resource-card"));
const resultCount = document.querySelector("#result-count");
const emptyState = document.querySelector("#empty-state");

let activeCategory = "All";

function normalize(value) {
  return value.trim().toLowerCase();
}

function applyFilters() {
  const query = normalize(searchInput ? searchInput.value : "");
  let visible = 0;

  for (const card of cards) {
    const matchesCategory =
      activeCategory === "All" || card.dataset.category === activeCategory;
    const matchesQuery = !query || card.dataset.search.includes(query);
    const show = matchesCategory && matchesQuery;
    card.hidden = !show;
    if (show) visible += 1;
  }

  if (resultCount) {
    if (visible === cards.length) {
      resultCount.textContent = `Showing all ${cards.length} options.`;
    } else {
      resultCount.textContent = `Showing ${visible} of ${cards.length} options.`;
    }
  }

  if (emptyState) {
    emptyState.hidden = visible !== 0;
  }
}

for (const button of filterButtons) {
  button.addEventListener("click", () => {
    activeCategory = button.dataset.filter || "All";
    for (const other of filterButtons) {
      other.classList.toggle("is-active", other === button);
    }
    applyFilters();
  });
}

if (searchInput) {
  searchInput.addEventListener("input", applyFilters);
  searchInput.addEventListener("search", applyFilters);
}

applyFilters();
