const menuFilters = document.querySelectorAll("[data-filter]");
const menuItems = document.querySelectorAll(".product-card[data-category]");

menuFilters.forEach((filter) => {
  filter.addEventListener("click", () => {
    const selectedFilter = filter.dataset.filter;

    menuFilters.forEach((item) => {
      const isSelected = item === filter;
      item.classList.toggle("is-active", isSelected);
      item.setAttribute("aria-pressed", String(isSelected));
    });

      menuItems.forEach((item) => {
      const isVisible =
        selectedFilter === "all" || item.dataset.category === selectedFilter;
      item.hidden = !isVisible;
    });
  });
});
