/* ==========================================================================
   BUNBAAZ (बनबाज़) — Best Sellers Interactive Logic (Part 03)
   Reuses BUNBAAZ_MENU (menu-data.js) + createBunbaazThaila (thaila-ui.js)
   ========================================================================== */

window.addEventListener("DOMContentLoaded", () => {
  const DATA = window.BUNBAAZ_MENU;
  if (!DATA || typeof window.createBunbaazThaila !== "function") return;

  const isSnapshot = new URLSearchParams(window.location.search).has("snapshot");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (isSnapshot) document.body.classList.add("is-snapshot");

  // Spotlight Bestsellers (Act 1 + Act 3 Ranked Lineup)
  const SPOTLIGHT_META = {
    "zinger-burger": {
      rank: "#1",
      hi: "ज़िंगर बर्गर",
      heat: "TEZ ▲",
      cutout: "./assets/bestsellers/zinger-cutout.png",
    },
    "chicken-egg-burger": {
      rank: "#2",
      hi: "चिकन एग बर्गर",
      heat: null,
      cutout: "./assets/bestsellers/chicken-egg-cutout.png",
    },
    "veg-cheese-burger": {
      rank: "#3",
      hi: "वेज चीज़ बर्गर",
      heat: null,
      cutout: "./assets/bestsellers/veg-cheese-cutout.png",
    },
    "potato-wedges": {
      rank: "#4",
      hi: "मसाला वेजेज़",
      heat: null,
      cutout: "./assets/bestsellers/potato-wedges-cutout.png",
    },
  };

  // Exact Pixel-Calibrated 7-Layer Exploded Coordinates for chicken-egg-exploded.png (217x520 desktop stack)
  const CHICKEN_EGG_ID = "chicken-egg-burger";
  const EGG_LAYERS = [
    { num: "01", side: "right", y: "8.0%", xAnchor: "82px", title: "Sesame Brioche", note: "Butter-glazed crown bun" },
    { num: "02", side: "left", y: "22.5%", xAnchor: "71px", title: "Red Onion Rings", note: "Hand-sliced crisp crunch" },
    { num: "03", side: "right", y: "32.7%", xAnchor: "71px", title: "Vine Tomatoes", note: "Fresh-cut twin slices" },
    { num: "04", side: "left", y: "46.8%", xAnchor: "82px", title: "Tawa Egg & Cheddar", note: "Crispy fried egg over cheddar melt" },
    { num: "05", side: "right", y: "63.4%", xAnchor: "79px", title: "Masala Chicken", note: "Herb-charred whole tawa patty" },
    { num: "06", side: "left", y: "78.4%", xAnchor: "89px", title: "Lettuce & Tadka Mayo", note: "Crisp greens + smoky drizzle" },
    { num: "07", side: "right", y: "93.4%", xAnchor: "80px", title: "Toasted Heel Bun", note: "Golden butter-seared base" },
  ];

  // DOM References
  const spotTabs = Array.from(document.querySelectorAll(".rank-chip"));
  const spotPanel = document.getElementById("spot-panel");
  const spotImg = document.getElementById("spot-img");
  const spotSealNum = document.getElementById("spot-seal-num");
  const spotFssai = document.getElementById("spot-fssai");
  const spotHeat = document.getElementById("spot-heat");
  const spotTitle = document.getElementById("spot-title");
  const spotHi = document.getElementById("spot-hi");
  const spotPrice = document.getElementById("spot-price");
  const spotCtaSlot = document.getElementById("spot-cta-slot");
  const spotCustomBtn = document.getElementById("spot-custom-btn");

  const diagramCallouts = document.getElementById("diagram-callouts");
  const mobileLayerPins = document.getElementById("mobile-layer-pins");
  const aqbActions = document.getElementById("aqb-actions");
  const podiumGrid = document.getElementById("podium-grid");

  let activeSpotId = "zinger-burger";
  let activeLayerIdx = 3; // Highlight Tawa Egg & Cheddar (04) by default
  let motionInitialized = false;

  const thaila = window.createBunbaazThaila({
    onBagChange: () => renderAllQuantities(),
  });

  function renderQuantityAction(itemId, qty, label) {
    const item = thaila.getItemById(itemId);
    const name = item ? item.name : "dish";
    if (qty > 0) {
      return `
        <div class="stepper" role="group" aria-label="${name} quantity">
          <button type="button" class="stepper-btn" data-bs-dec="${itemId}" aria-label="Decrease ${name}">&minus;</button>
          <span class="stepper-qty">${qty}</span>
          <button type="button" class="stepper-btn" data-bs-inc="${itemId}" aria-label="Increase ${name}">+</button>
        </div>
      `;
    }
    return `<button type="button" class="btn-add" data-bs-add="${itemId}">${label}</button>`;
  }

  function formatSpotlightTitle(name) {
    const parts = name.trim().split(" ");
    if (parts.length <= 1) return name;
    const last = parts.pop();
    return `${parts.join(" ")} <span>${last}</span>`;
  }

  // =========================================================================
  // ACT 1 — CROWN HERO SPOTLIGHT
  // =========================================================================
  function renderSpotlight(animate = false) {
    const item = thaila.getItemById(activeSpotId);
    const meta = SPOTLIGHT_META[activeSpotId];
    if (!item || !meta) return;

    const isVeg = item.diet === "veg";
    const dietClass = isVeg ? "veg" : "nonveg";
    const qty = thaila.getItemTotalQty(item.id);

    if (spotSealNum) spotSealNum.textContent = meta.rank;
    if (spotImg) {
      spotImg.src = meta.cutout;
      spotImg.alt = item.name;
    }
    if (spotFssai) {
      spotFssai.className = `fssai-pill ${dietClass}`;
      spotFssai.innerHTML = `<span class="diet-mark ${dietClass}" aria-hidden="true"></span>${isVeg ? "VEG" : "NON-VEG"}`;
    }
    if (spotHeat) {
      if (meta.heat) {
        spotHeat.textContent = meta.heat;
        spotHeat.hidden = false;
      } else {
        spotHeat.hidden = true;
      }
    }
    if (spotTitle) spotTitle.innerHTML = formatSpotlightTitle(item.name);
    if (spotHi) spotHi.textContent = meta.hi;
    if (spotPrice) spotPrice.textContent = `₹${item.price}`;
    if (spotCtaSlot) {
      spotCtaSlot.innerHTML =
        qty > 0
          ? renderQuantityAction(item.id, qty, "+ ADD TO THAILA")
          : `<button type="button" class="btn-add-hero" data-bs-add="${item.id}">+ ADD TO THAILA</button>`;
    }
    if (spotCustomBtn) {
      spotCustomBtn.textContent = item.customizable ? "CUSTOMIZE" : "DETAILS";
      spotCustomBtn.dataset.openCustom = item.id;
    }

    spotTabs.forEach((t) => {
      const isOn = t.dataset.spot === activeSpotId;
      t.classList.toggle("is-active", isOn);
      t.setAttribute("aria-selected", String(isOn));
    });

    if (animate && window.gsap && !prefersReducedMotion && !isSnapshot) {
      gsap.fromTo(
        spotImg,
        { scale: 0.88, opacity: 0.25, y: 12 },
        { scale: 1, opacity: 1, y: 0, duration: 0.45, ease: "back.out(1.4)", clearProps: "transform,opacity" }
      );
      gsap.fromTo(
        [spotTitle, spotHi, spotPrice],
        { y: 10, opacity: 0.35 },
        { y: 0, opacity: 1, duration: 0.32, stagger: 0.04, ease: "power2.out", clearProps: "transform,opacity" }
      );
    }
  }

  // =========================================================================
  // ACT 2 — EXPLODED CHICKEN EGG BURGER INGREDIENTS DIAGRAM
  // =========================================================================
  function renderIngredientsDiagram() {
    if (diagramCallouts) {
      diagramCallouts.innerHTML = EGG_LAYERS.map((layer, idx) => {
        const isActive = idx === activeLayerIdx;
        const styleVars = `--row-y:${layer.y};--x-anchor:${layer.xAnchor};`;
        const labelHtml = `
          <span class="diagram-label">
            <strong data-num="${layer.num}">${layer.title}</strong>
            <span>${layer.note}</span>
          </span>
        `;
        const innerHtml =
          layer.side === "left"
            ? `${labelHtml}<span class="diagram-line" aria-hidden="true"></span><span class="diagram-dot" aria-hidden="true"></span>`
            : `<span class="diagram-dot" aria-hidden="true"></span><span class="diagram-line" aria-hidden="true"></span>${labelHtml}`;

        return `
          <button
            type="button"
            class="diagram-row is-${layer.side} ${isActive ? "is-active" : ""}"
            data-layer-idx="${idx}"
            style="${styleVars}"
            aria-pressed="${isActive}"
          >
            ${innerHtml}
          </button>
        `;
      }).join("");
    }

    if (mobileLayerPins) {
      mobileLayerPins.innerHTML = EGG_LAYERS.map((layer, idx) => {
        const isActive = idx === activeLayerIdx;
        return `
          <button
            type="button"
            class="m-pin is-${layer.side} ${isActive ? "is-active" : ""}"
            data-layer-idx="${idx}"
            style="--row-y:${layer.y};"
            aria-label="Inspect ${layer.title}"
          >${idx + 1}</button>
        `;
      }).join("");
    }
  }

  function syncActiveLayerHighlight() {
    document.querySelectorAll("[data-layer-idx]").forEach((el) => {
      const idx = Number(el.dataset.layerIdx);
      const isOn = idx === activeLayerIdx;
      el.classList.toggle("is-active", isOn);
      if (el.hasAttribute("aria-pressed")) {
        el.setAttribute("aria-pressed", String(isOn));
      }
    });
  }

  function renderIngredientQuickBar() {
    const item = thaila.getItemById(CHICKEN_EGG_ID);
    if (!item || !aqbActions) return;
    const qty = thaila.getItemTotalQty(item.id);
    aqbActions.innerHTML = `
      <button type="button" class="custom-link" data-open-custom="${item.id}">Customize</button>
      ${renderQuantityAction(item.id, qty, "+ ADD")}
    `;
  }

  // =========================================================================
  // ACT 3 — CROWD FAVORITES PODIUM (#01 - #04)
  // =========================================================================
  function renderPodium() {
    if (!podiumGrid) return;
    const rankOrder = Object.keys(SPOTLIGHT_META);

    podiumGrid.innerHTML = rankOrder
      .map((itemId, i) => {
        const item = thaila.getItemById(itemId);
        if (!item) return "";
        const qty = thaila.getItemTotalQty(item.id);
        const isVeg = item.diet === "veg";
        const dietClass = isVeg ? "veg" : "nonveg";
        const rankLabel = `#0${i + 1}`;
        const customBtnHtml = item.customizable
          ? `<button type="button" class="custom-link" data-open-custom="${item.id}">Customizable</button>`
          : `<button type="button" class="custom-link is-detail" data-open-custom="${item.id}">Details</button>`;

        return `
          <article class="podium-card ${qty > 0 ? "in-bag" : ""}" data-item-id="${item.id}">
            <div class="dish-media">
              <span class="podium-rank">${rankLabel}</span>
              <button type="button" class="dish-media-btn" data-open-custom="${item.id}" aria-label="${item.customizable ? "Customize" : "View details for"} ${item.name}">
                <img src="${item.image}" alt="${item.name}" decoding="async" />
              </button>
              <div class="media-badges">
                <span class="fssai-pill ${dietClass}"><span class="diet-mark ${dietClass}" aria-hidden="true"></span>${isVeg ? "VEG" : "NON-VEG"}</span>
              </div>
            </div>
            <div class="dish-body">
              <h3 class="dish-title">${item.name}</h3>
              <div class="dish-foot">
                <div class="price-block">
                  <span class="dish-price">₹${item.price}</span>
                  ${customBtnHtml}
                </div>
                ${renderQuantityAction(item.id, qty, "+ ADD")}
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function renderAllQuantities() {
    renderSpotlight(false);
    renderIngredientQuickBar();
    renderPodium();
  }

  // =========================================================================
  // INTERACTIONS
  // =========================================================================
  spotTabs.forEach((tab, idx) => {
    tab.addEventListener("click", () => {
      const nextId = tab.dataset.spot;
      if (!nextId || nextId === activeSpotId) return;
      activeSpotId = nextId;
      if (spotPanel && tab.id) spotPanel.setAttribute("aria-labelledby", tab.id);
      renderSpotlight(true);
    });

    tab.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        const dir = e.key === "ArrowRight" ? 1 : -1;
        const next = spotTabs[(idx + dir + spotTabs.length) % spotTabs.length];
        next.focus();
        next.click();
      }
    });
  });

  const diagramEl = document.getElementById("ingredient-diagram");
  if (diagramEl) {
    diagramEl.addEventListener("click", (e) => {
      const row = e.target.closest("[data-layer-idx]");
      if (row) {
        activeLayerIdx = Number(row.dataset.layerIdx);
        syncActiveLayerHighlight();
      }
    });

    diagramEl.addEventListener("mouseover", (e) => {
      const row = e.target.closest("[data-layer-idx]");
      if (row) {
        const nextIdx = Number(row.dataset.layerIdx);
        if (nextIdx !== activeLayerIdx) {
          activeLayerIdx = nextIdx;
          syncActiveLayerHighlight();
        }
      }
    });
  }

  document.querySelector("main").addEventListener("click", (e) => {
    const addBtn = e.target.closest("[data-bs-add]");
    if (addBtn) {
      thaila.addToBag(addBtn.dataset.bsAdd, []);
      return;
    }
    const incBtn = e.target.closest("[data-bs-inc]");
    if (incBtn) {
      thaila.adjustItemFromCard(incBtn.dataset.bsInc, 1);
      return;
    }
    const decBtn = e.target.closest("[data-bs-dec]");
    if (decBtn) {
      thaila.adjustItemFromCard(decBtn.dataset.bsDec, -1);
      return;
    }
    const customBtn = e.target.closest("[data-open-custom]");
    if (customBtn) {
      thaila.openCustomModal(customBtn.dataset.openCustom);
    }
  });

  // Initial Paint
  renderSpotlight(false);
  renderIngredientsDiagram();
  renderIngredientQuickBar();
  renderPodium();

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
      gsap.from(".bs-hero-stage", {
        y: 22,
        opacity: 0,
        duration: 0.7,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });

      gsap.to(".spotlight-burger", {
        y: -8,
        rotation: 1,
        duration: 2.8,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      gsap.from(".rank-seal", {
        scale: 0,
        rotation: -24,
        duration: 0.65,
        delay: 0.25,
        ease: "back.out(1.7)",
        clearProps: "scale",
      });

      if (hasScrollTrigger) {
        gsap.from(".exploded-stack-img", {
          scrollTrigger: { trigger: "#anatomy", start: "top 80%", once: true },
          y: 28,
          opacity: 0,
          duration: 0.75,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });

        gsap.from(".diagram-callouts .diagram-row", {
          scrollTrigger: { trigger: "#anatomy", start: "top 82%", once: true },
          opacity: 0,
          y: 10,
          duration: 0.35,
          stagger: 0.035,
          ease: "power2.out",
          clearProps: "transform,opacity",
        });

        gsap.from("#podium .podium-card", {
          scrollTrigger: { trigger: "#podium", start: "top 82%", once: true },
          y: 28,
          opacity: 0,
          duration: 0.6,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });
      }
    }
  }

  if (document.readyState === "complete") {
    initMotion();
  } else {
    window.addEventListener("load", initMotion, { once: true });
  }
});
