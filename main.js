document.addEventListener("DOMContentLoaded", () => {
  /* ================= MOBILE MENU ================= */
  const menuToggle = document.getElementById("menuToggle");
  const menu = document.getElementById("menu");

  if (menuToggle && menu) {
    menuToggle.addEventListener("click", () => {
      const isOpen = menu.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    // close menu when clicking a link (mobile UX)
    menu.querySelectorAll("a").forEach(a => {
      a.addEventListener("click", () => {
        if (window.innerWidth <= 768) {
          menu.classList.remove("open");
          menuToggle.setAttribute("aria-expanded", "false");
        }
      });
    });
  }

  /* ================= RECOMMENDATIONS SLIDER ================= */
  const track = document.getElementById("recoTrack");
  const cards = document.querySelectorAll("#recoTrack .reco-card");
  const dotsWrap = document.getElementById("recoDots");
  const prevBtn = document.getElementById("recoPrev");
  const nextBtn = document.getElementById("recoNext");

  if (!track || cards.length === 0 || !dotsWrap) return;

  const GAP = 18; // must match CSS gap
  let index = 0;

  const cardWidth = () => cards[0].getBoundingClientRect().width;

  function maxIndex() {
    // how many cards fit in the window
    const windowEl = track.closest(".reco-window");
    if (!windowEl) return cards.length - 1;

    const visible = Math.max(1, Math.floor((windowEl.clientWidth + GAP) / (cardWidth() + GAP)));
    return Math.max(0, cards.length - visible);
  }

  function clampIndex() {
    index = Math.max(0, Math.min(index, maxIndex()));
  }

  function update() {
    clampIndex();
    const offset = (cardWidth() + GAP) * index;
    track.style.transition = "transform .4s ease";
    track.style.transform = `translateX(-${offset}px)`;

    dotsWrap.querySelectorAll(".reco-dot").forEach((d, i) => {
      d.classList.toggle("active", i === index);
    });
  }

  // create dots (one per "step")
  function rebuildDots() {
    dotsWrap.innerHTML = "";
    const steps = maxIndex() + 1;

    for (let i = 0; i < steps; i++) {
      const dot = document.createElement("div");
      dot.className = "reco-dot" + (i === index ? " active" : "");
      dot.addEventListener("click", () => {
        index = i;
        update();
      });
      dotsWrap.appendChild(dot);
    }
  }

  rebuildDots();

  if (nextBtn) nextBtn.addEventListener("click", () => {
    index += 1;
    update();
  });

  if (prevBtn) prevBtn.addEventListener("click", () => {
    index -= 1;
    update();
  });

  // swipe support
  let startX = 0;
  let down = false;

  track.addEventListener("touchstart", (e) => {
    down = true;
    startX = e.touches[0].clientX;
  }, { passive: true });

  track.addEventListener("touchend", (e) => {
    if (!down) return;
    down = false;

    const endX = e.changedTouches[0].clientX;
    const diff = endX - startX;

    if (diff < -50) index += 1;
    if (diff > 50) index -= 1;
    update();
  });

  window.addEventListener("resize", () => {
    track.style.transition = "none";
    clampIndex();
    rebuildDots();
    update();
  });

  update();
});