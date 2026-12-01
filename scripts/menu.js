document.addEventListener("DOMContentLoaded", () => {
  const menuBtn = document.getElementById("menu-btn");
  const mobileMenu = document.getElementById("mobile-menu");
  const iconHamburger = document.getElementById("icon-hamburger");
  const iconClose = document.getElementById("icon-close");
  const mobileLinks = document.querySelectorAll(".mobile-link");
  const navbar = document.getElementById("main-navbar");

  /* ---------- Mobile menu (unchanged) ---------- */
  if (menuBtn && mobileMenu) {
    const toggleMenu = (forceClose = false) => {
      const isHidden = forceClose
        ? true
        : mobileMenu.classList.contains("hidden");

      if (forceClose || !isHidden) {
        mobileMenu.classList.add("hidden");
        iconHamburger?.classList.remove("hidden");
        iconClose?.classList.add("hidden");
        menuBtn.setAttribute("aria-expanded", "false");
      } else {
        mobileMenu.classList.remove("hidden");
        iconHamburger?.classList.add("hidden");
        iconClose?.classList.remove("hidden");
        menuBtn.setAttribute("aria-expanded", "true");
      }
    };

    menuBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleMenu();
    });

    mobileLinks.forEach((link) => {
      link.addEventListener("click", () => toggleMenu(true));
    });

    document.addEventListener("click", (e) => {
      if (!mobileMenu.contains(e.target) && !menuBtn.contains(e.target)) {
        toggleMenu(true);
      }
    });
  }

  /* ---------- Floating navbar on scroll ---------- */
  if (!navbar) return;

  const inner = navbar.firstElementChild; // the h-20 sm:h-28 container

  // Classes that make up the "normal" (in-hero) state
  const normalClasses = [
    "sticky",
    "top-0",
    "w-full",
    "rounded-t-[20px]",
    "border-b",
  ];
  // Classes for the floating state
  const floatingClasses = [
    "fixed",
    "top-3",
    "sm:top-4",
    "left-0",
    "right-0",
    "mx-auto",
    "w-[calc(100%-1.5rem)]",
    "max-w-[88rem]",
    "rounded-[20px]",
    "bg-[#253B2F]",
    "backdrop-blur-md",
    "shadow-lg",
    "shadow-black/20",
    "navbar-float-in",
  ];
  // Inner height: tall in hero, compact when floating
  const innerNormal = ["h-20", "sm:h-28"];
  const innerFloating = ["h-16", "sm:h-20"];

  // Spacer keeps the hero layout from jumping when the navbar leaves the flow
  const spacer = document.createElement("div");
  spacer.setAttribute("aria-hidden", "true");
  spacer.style.display = "none";
  navbar.parentNode.insertBefore(spacer, navbar);

  let isFloating = false;

  const setFloating = (floating) => {
    if (floating === isFloating) return;
    isFloating = floating;

    if (floating) {
      spacer.style.height = navbar.offsetHeight + "px";
      spacer.style.display = "block";
      navbar.classList.remove(...normalClasses);
      navbar.classList.add(...floatingClasses);
      inner?.classList.remove(...innerNormal);
      inner?.classList.add(...innerFloating);
    } else {
      navbar.classList.remove(...floatingClasses);
      navbar.classList.add(...normalClasses);
      inner?.classList.remove(...innerFloating);
      inner?.classList.add(...innerNormal);
      spacer.style.display = "none";
    }
  };

  const handleScroll = () => setFloating(window.scrollY > 420);

  handleScroll();
  window.addEventListener("scroll", handleScroll, { passive: true });
});
