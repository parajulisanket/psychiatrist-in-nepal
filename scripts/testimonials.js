document.addEventListener("DOMContentLoaded", () => {
  const quotes = [...document.querySelectorAll("[data-tm-quote]")];
  const names = [...document.querySelectorAll("[data-tm-name]")];
  const avatars = [...document.querySelectorAll("[data-tm-avatar]")];
  if (!quotes.length || quotes.length !== avatars.length) return;

  let current = 0;

  const show = (index) => {
    if (index === current) return;
    const prev = current;

    [quotes, names].forEach((list) => {
      const oldItem = list[prev];
      const newItem = list[index];

      // Old text slides out to the left
      oldItem.classList.remove("is-active");
      oldItem.classList.add("is-leaving");
      clearTimeout(oldItem._leaveTimer);
      oldItem._leaveTimer = setTimeout(
        () => oldItem.classList.remove("is-leaving"),
        700,
      );

      // New text comes in from the right
      clearTimeout(newItem._leaveTimer);
      newItem.classList.remove("is-leaving");
      newItem.classList.add("is-active");
    });

    avatars[prev].classList.remove("is-active");
    avatars[prev].setAttribute("aria-selected", "false");
    avatars[index].classList.add("is-active");
    avatars[index].setAttribute("aria-selected", "true");

    current = index;
  };

  avatars[0].setAttribute("aria-selected", "true");
  avatars.forEach((avatar, i) =>
    avatar.addEventListener("click", () => show(i)),
  );
});
