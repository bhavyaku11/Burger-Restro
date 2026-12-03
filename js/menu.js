/* ==========================================================================
   BUNBAAZ (बनबाज़) — Menu Page Filtering, Search & Catalog (Part 02)
   Reuses createBunbaazThaila (js/thaila-ui.js) for Bag, Modal & Overlay Lock
   ========================================================================== */

window.addEventListener("DOMContentLoaded", () => {
  const DATA = window.BUNBAAZ_MENU;
  if (!DATA || typeof window.createBunbaazThaila !== "function") return;

  const isSnapshot = new URLSearchParams(window.location.search).has("snapshot");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (isSnapshot) document.body.classList.add("is-snapshot");

  const catalogEl = document.getElementById("menu-catalog");
  const searchInput = document.getElementById("menu-search");
  const searchClearBtn = document.getElementById("search-clear");
  const catTabs = Array.from(document.querySelectorAll(".cat-tab"));
  const pureVegBtn = document.getElementById("pure-veg-btn");
  const spicyOnlyBtn = document.getElementById("spicy-only-btn");
  const sortDropdownEl = document.getElementById("menu-sort-dropdown");

  const filterState = {
    category: "all",
    pureVeg: false,
    spicyOnly: false,
    search: "",
    sort: "featured",
  };

  const sortDropdown = window.createBunbaazDropdown
    ? window.createBunbaazDropdown(sortDropdownEl, {
        onChange: (val) => {
          filterState.sort = val;
          renderCatalog(true);
        },
      })
    : null;

  const thaila = window.createBunbaazThaila({
    onBagChange: () => renderCatalog(false),
    getPureVeg: () => filterState.pureVeg,
  });

  function getFilteredItems(ignoreCategory = false) {
    const q = filterState.search.trim().toLowerCase();
    let list = DATA.ITEMS.filter((item) => {
      if (item.addaOnly) return false;
      if (!ignoreCategory && filterState.category !== "all" && item.category !== filterState.category) return false;
      if (filterState.pureVeg && item.diet !== "veg") return false;
      if (filterState.spicyOnly && !item.spicy) return false;
      if (q) {
        const hay = `${item.name} ${item.desc} ${item.category} ${item.diet}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (filterState.sort === "price-asc") {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (filterState.sort === "price-desc") {
      list = [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }

  function updateTabCounts() {
    const base = getFilteredItems(true);
    const counts = {
      all: base.length,
      veg: base.filter((i) => i.category === "veg").length,
      nonveg: base.filter((i) => i.category === "nonveg").length,
      snacks: base.filter((i) => i.category === "snacks").length,
    };
    document.querySelectorAll("[data-count]").forEach((el) => {
      const k = el.dataset.count;
      if (counts[k] !== undefined) el.textContent = String(counts[k]);
    });
  }

  function renderDishCard(item) {
    const qty = thaila.getItemTotalQty(item.id);
    const isVeg = item.diet === "veg";
    const fssaiLabel = isVeg ? "VEG" : "NON-VEG";
    const dietClass = isVeg ? "veg" : "nonveg";

    const badgeHtml = item.badge
      ? `<span class="tag-pill ${item.badge.type === "best" ? "tag-best" : "tag-tez"}">${item.badge.text}</span>`
      : "";

    const actionHtml =
      qty > 0
        ? `<div class="stepper" role="group" aria-label="${item.name} quantity">
             <button type="button" class="stepper-btn" data-card-dec="${item.id}" aria-label="Decrease ${item.name}">&minus;</button>
             <span class="stepper-qty">${qty}</span>
             <button type="button" class="stepper-btn" data-card-inc="${item.id}" aria-label="Increase ${item.name}">+</button>
           </div>`
        : `<button type="button" class="btn-add" data-card-add="${item.id}">+ ADD</button>`;

    const customBtnHtml = item.customizable
      ? `<button type="button" class="custom-link" data-open-custom="${item.id}">Customizable</button>`
      : `<button type="button" class="custom-link is-detail" data-open-custom="${item.id}">Details</button>`;

    const mediaInner = `<button type="button" class="dish-media-btn" data-open-custom="${item.id}" aria-label="${item.customizable ? "Customize" : "View details for"} ${item.name}">
           <img src="${item.image}" alt="${item.name}" loading="lazy" decoding="async" />
         </button>`;

    return `
      <article class="dish-card ${qty > 0 ? "in-bag" : ""}" data-item-id="${item.id}">
        <div class="dish-media">
          ${mediaInner}
          <div class="media-badges">
            <span class="fssai-pill ${dietClass}"><span class="diet-mark ${dietClass}" aria-hidden="true"></span>${fssaiLabel}</span>
            ${badgeHtml}
          </div>
        </div>
        <div class="dish-body">
          <h3 class="dish-title">${item.name}</h3>
          <div class="dish-foot">
            <div class="price-block">
              <span class="dish-price">₹${item.price}</span>
              ${customBtnHtml}
            </div>
            ${actionHtml}
          </div>
        </div>
      </article>
    `;
  }

  function renderCatalog(animate = false) {
    updateTabCounts();
    const filtered = getFilteredItems(false);

    if (!filtered.length) {
      const hint = filterState.pureVeg
        ? "Pure Veg filter is ON — turn it off or clear your search to explore everything."
        : "Try another craving keyword or reset your filters.";
      catalogEl.innerHTML = `
        <div class="empty-state">
          <h3>Kuch Nahi Mila!</h3>
          <p>${hint}</p>
          <button type="button" class="btn-reset" id="reset-filters-btn">RESET FILTERS</button>
        </div>
      `;
      const resetBtn = document.getElementById("reset-filters-btn");
      if (resetBtn) resetBtn.addEventListener("click", resetAllFilters);
      return;
    }

    const categoriesToRender =
      filterState.category === "all"
        ? DATA.CATEGORIES
        : DATA.CATEGORIES.filter((c) => c.id === filterState.category);

    const sectionsHtml = categoriesToRender
      .map((cat) => {
        const items = filtered.filter((i) => i.category === cat.id);
        if (!items.length) return "";
        return `
          <section class="cat-section" id="cat-${cat.id}" aria-labelledby="heading-${cat.id}">
            <div class="cat-head">
              <div class="cat-head-left">
                <span class="cat-num">${cat.num}</span>
                <h2 class="cat-name" id="heading-${cat.id}">${cat.title}</h2>
                <span class="cat-hi" lang="hi">${cat.hindi}</span>
              </div>
            </div>
            <div class="card-grid">
              ${items.map(renderDishCard).join("")}
            </div>
          </section>
        `;
      })
      .join("");

    catalogEl.innerHTML = sectionsHtml;

    if (animate && window.gsap && !prefersReducedMotion && !isSnapshot) {
      gsap.from("#menu-catalog .dish-card", {
        y: 18,
        opacity: 0,
        duration: 0.42,
        stagger: 0.035,
        ease: "power2.out",
        clearProps: "transform,opacity",
      });
    }
  }

  function syncCategoryTabUI() {
    catTabs.forEach((tab) => {
      const active = tab.dataset.cat === filterState.category;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
    });
  }

  function resetAllFilters() {
    filterState.category = "all";
    filterState.pureVeg = false;
    filterState.spicyOnly = false;
    filterState.search = "";
    filterState.sort = "featured";

    if (searchInput) searchInput.value = "";
    if (searchClearBtn) searchClearBtn.hidden = true;
    if (pureVegBtn) pureVegBtn.setAttribute("aria-checked", "false");
    if (spicyOnlyBtn) spicyOnlyBtn.setAttribute("aria-pressed", "false");
    if (sortDropdown) sortDropdown.setValue("featured");
    syncCategoryTabUI();
    renderCatalog(true);
  }

  catTabs.forEach((tab, idx) => {
    tab.addEventListener("click", () => {
      const nextCat = tab.dataset.cat;
      if (nextCat === filterState.category) return;
      if (nextCat === "nonveg" && filterState.pureVeg) {
        filterState.pureVeg = false;
        if (pureVegBtn) pureVegBtn.setAttribute("aria-checked", "false");
        thaila.showToast("Pure Veg turned OFF to show Non-Veg Burgers");
      }
      filterState.category = nextCat;
      syncCategoryTabUI();
      renderCatalog(true);
    });

    tab.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        const dir = e.key === "ArrowRight" ? 1 : -1;
        const next = catTabs[(idx + dir + catTabs.length) % catTabs.length];
        next.focus();
        next.click();
      }
    });
  });

  if (pureVegBtn) {
    pureVegBtn.addEventListener("click", () => {
      filterState.pureVeg = !filterState.pureVeg;
      pureVegBtn.setAttribute("aria-checked", String(filterState.pureVeg));
      if (filterState.pureVeg && filterState.category === "nonveg") {
        filterState.category = "veg";
        syncCategoryTabUI();
      }
      renderCatalog(true);
      thaila.showToast(filterState.pureVeg ? "Pure Veg mode ON" : "Showing all Veg & Non-Veg dishes");
    });
  }

  if (spicyOnlyBtn) {
    spicyOnlyBtn.addEventListener("click", () => {
      filterState.spicyOnly = !filterState.spicyOnly;
      spicyOnlyBtn.setAttribute("aria-pressed", String(filterState.spicyOnly));
      renderCatalog(true);
    });
  }

  let motionInitialized = false;

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      filterState.search = searchInput.value;
      if (searchClearBtn) searchClearBtn.hidden = !filterState.search.length;
      renderCatalog(false);
    });
  }

  if (searchClearBtn) {
    searchClearBtn.addEventListener("click", () => {
      filterState.search = "";
      if (searchInput) {
        searchInput.value = "";
        searchInput.focus();
      }
      searchClearBtn.hidden = true;
      renderCatalog(true);
    });
  }

  if (catalogEl) {
    catalogEl.addEventListener("click", (e) => {
      const addBtn = e.target.closest("[data-card-add]");
      if (addBtn) {
        thaila.addToBag(addBtn.dataset.cardAdd, []);
        return;
      }
      const incBtn = e.target.closest("[data-card-inc]");
      if (incBtn) {
        thaila.adjustItemFromCard(incBtn.dataset.cardInc, 1);
        return;
      }
      const decBtn = e.target.closest("[data-card-dec]");
      if (decBtn) {
        thaila.adjustItemFromCard(decBtn.dataset.cardDec, -1);
        return;
      }
      const customBtn = e.target.closest("[data-open-custom]");
      if (customBtn) {
        thaila.openCustomModal(customBtn.dataset.openCustom);
      }
    });
  }

  renderCatalog(false);

  if (isSnapshot || prefersReducedMotion) return;

  function initMotion() {
    if (motionInitialized) return;
    motionInitialized = true;

    const hasGSAP = typeof gsap !== "undefined";
    const hasScrollTrigger = typeof ScrollTrigger !== "undefined";
    const hasLenis = typeof Lenis !== "undefined";

    if (hasGSAP && hasScrollTrigger) gsap.registerPlugin(ScrollTrigger);

    if (hasLenis) {
      const lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
      thaila.setLenis(lenis);
      if (hasGSAP) {
        if (hasScrollTrigger) lenis.on("scroll", ScrollTrigger.update);
        gsap.ticker.add((time) => lenis.raf(time * 1000));
        gsap.ticker.lagSmoothing(0);
      } else {
        function raf(time) {
          lenis.raf(time);
          requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);
      }
    }

    if (hasGSAP) {
      gsap.from(".menu-hero-card", {
        y: 20,
        opacity: 0,
        duration: 0.65,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
      gsap.from("#menu-catalog .dish-card", {
        y: 22,
        opacity: 0,
        duration: 0.55,
        stagger: 0.04,
        delay: 0.12,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
    }
  }

  if (document.readyState === "complete") {
    initMotion();
  } else {
    window.addEventListener("load", initMotion, { once: true });
  }
});
