document.addEventListener("DOMContentLoaded", () => {
  const tabs = document.querySelectorAll("[data-filter]");
  const cards = document.querySelectorAll("[data-category]");
  if (!tabs.length) return;

  tabs.forEach((tab) =>
    tab.addEventListener("click", () => {
      const filter = tab.dataset.filter;

      tabs.forEach((t) => t.classList.toggle("is-active", t === tab));

      cards.forEach((card) => {
        const show = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("hidden", !show);

        // replay the fade-in on the cards that are shown
        card.classList.remove("blog-in");
        if (show) {
          void card.offsetWidth;
          card.classList.add("blog-in");
        }
      });
    }),
  );
});
