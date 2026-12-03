/* ==========================================================================
   BUNBAAZ (बनबाज़) — Part 05: REVIEWS (लोगों की ज़बानी) Controller
   Spotlight Stories, Filterable Wall, Helpful Votes, Write Review Modal & Verdicts
   ========================================================================== */

window.addEventListener("DOMContentLoaded", () => {
  const DATA = window.BUNBAAZ_MENU;
  if (!DATA || typeof window.createBunbaazThaila !== "function") return;

  const VOTES_KEY = "bunbaaz_review_votes_v1";
  const USER_REVIEWS_KEY = "bunbaaz_user_reviews_v1";
  const isSnapshot = new URLSearchParams(window.location.search).has("snapshot");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (isSnapshot) document.body.classList.add("is-snapshot");

  const SPOTLIGHT_STORIES = {
    gurugram: {
      img: "./assets/adda/adda-cyberhub.jpg",
      alt: "Verified CyberHub order moment at BUNBAAZ",
      eta: "DELIVERED IN 11 MIN",
      quote:
        "“Ordered between two sprint meetings at CyberHub. Arrived still sizzling with zero soggy bun—the tadka spice dust hits right.”",
      author: "ROHAN M. · PRODUCT DESIGNER",
      meta: "5.0 ★ Verified CyberHub Order",
    },
    bengaluru: {
      img: "./assets/adda/adda-indiranagar.jpg",
      alt: "Verified Indiranagar rooftop night order at BUNBAAZ",
      eta: "ROOFTOP SERVE · 9 MIN",
      quote:
        "“11:45 PM craving sorted on 12th Main. Crisp fried tawa egg over cheddar with cold shikanji hits right.”",
      author: "DEVIKA R. · SOUND ENGINEER",
      meta: "5.0 ★ Verified Indiranagar Order",
    },
    mumbai: {
      img: "./assets/adda/adda-bandra.jpg",
      alt: "Verified Bandra late night window pickup at BUNBAAZ",
      eta: "PICKED UP AT 02:10 AM",
      quote:
        "“Post-edit Bandra run. That emerald shutter window firing double smash burgers past 2 AM is sacred Mumbai energy.”",
      author: "ZAID K. · FILM EDITOR",
      meta: "5.0 ★ Verified Pali Hill Order",
    },
  };

  const SEED_REVIEWS = [
    {
      id: "rev-1",
      name: "ANANYA S.",
      city: "bengaluru",
      place: "Indiranagar · 01:20 AM",
      rating: 5.0,
      lateNight: true,
      photo: "./assets/menu/chicken-egg-burger.jpg?v=2",
      title: "FRIED EGG + CHEDDAR IS UNBEATABLE",
      body: "Crisp lacy tawa egg edge on smoky chicken patty. Hands down Bengaluru’s cleanest 1 AM fix without greasy aftermath.",
      dishId: "chicken-egg-burger",
      dishShort: "CHICKEN EGG",
      helpful: 48,
    },
    {
      id: "rev-2",
      name: "KABIR T.",
      city: "mumbai",
      place: "Bandra West · Adda Booth",
      rating: 5.0,
      lateNight: true,
      photo: "./assets/adda/adda-bandra.jpg",
      title: "SHUTTER WINDOW + SHIKANJI VIBE",
      body: "Post-work 4X Squad Box with chilled masala shikanji on the Bandra verandah. Zero sogginess, full crunch till the last bite.",
      dishId: "adda-squad-box",
      dishShort: "SQUAD BOX",
      helpful: 64,
    },
    {
      id: "rev-3",
      name: "MEERA K.",
      city: "gurugram",
      place: "DLF Phase 4 · Lunch Drop",
      rating: 4.9,
      lateNight: false,
      photo: "./assets/menu/veg-paneer-burger.jpg?v=2",
      title: "PANEER CRUST STAYS CRISPY 20 MIN",
      body: "Finally a veg burger that isn’t boiled aloo mash. Charcoal-tawa paneer slab with mint mayo seriously slaps.",
      dishId: "veg-paneer-burger",
      dishShort: "VEG PANEER",
      helpful: 39,
    },
    {
      id: "rev-4",
      name: "VIKRAM D.",
      city: "gurugram",
      place: "CyberHub · 12:15 AM",
      rating: 5.0,
      lateNight: true,
      photo: null,
      title: "10 MINUTES FLAT TO TOWER C",
      body: "Steaming bag, crispy whole-muscle Zinger fillet, and actual roasted jeera warmth. Swapped my late-night fries habit for Potato Wedges.",
      dishId: "zinger-burger",
      dishShort: "ZINGER",
      helpful: 31,
    },
    {
      id: "rev-5",
      name: "RIYA P.",
      city: "mumbai",
      place: "Pali Hill · Evening Drop",
      rating: 5.0,
      lateNight: false,
      photo: "./assets/menu/chicken-schezwan-burger.jpg?v=2",
      title: "DESI SCHEZWAN THAT ACTUALLY BRINGS HEAT",
      body: "Real burnt garlic wok glaze and crunch. Not sweet bottled sauce—this is proper street-fire inside a buttered brioche.",
      dishId: "chicken-schezwan-burger",
      dishShort: "SCHEZWAN",
      helpful: 43,
    },
    {
      id: "rev-6",
      name: "SIDDHARTH N.",
      city: "bengaluru",
      place: "12th Main · Vinyl Night",
      rating: 4.8,
      lateNight: true,
      photo: "./assets/menu/potato-wedges.jpg?v=2",
      title: "ZERO SOGGY WEDGES & GOOD TUNES",
      body: "Skin-on chaat wedges + Spicy Chicken at midnight while dual turntables spun indie-desi sets. 10/10 Friday spot.",
      dishId: "potato-wedges",
      dishShort: "WEDGES",
      helpful: 27,
    },
  ];

  const VERDICT_DISHES = [
    {
      id: "zinger-burger",
      cutout: "./assets/bestsellers/zinger-cutout.png",
      score: "4.9 ★",
      stat: "99% would reorder · 3,420 ratings",
    },
    {
      id: "chicken-egg-burger",
      cutout: "./assets/bestsellers/chicken-egg-cutout.png",
      score: "4.9 ★",
      stat: "97% would reorder · 2,890 ratings",
    },
    {
      id: "veg-paneer-burger",
      cutout: "./assets/bestsellers/veg-paneer-cutout.png",
      score: "4.8 ★",
      stat: "96% Veg favorite · 2,110 ratings",
    },
    {
      id: "potato-wedges",
      cutout: "./assets/bestsellers/potato-wedges-cutout.png",
      score: "4.8 ★",
      stat: "98% crispy arrival · 1,940 ratings",
    },
  ];

  const STAR_HINTS = {
    1: "1/5 · THANDA",
    2: "2/5 · MILD HEAT",
    3: "3/5 · THEEK HAI",
    4: "4/5 · KADAK",
    5: "5/5 · FULL TADKA",
  };

  // DOM References
  const spotTabs = Array.from(document.querySelectorAll(".spot-story-tab"));
  const spotImg = document.getElementById("spot-story-img");
  const spotEta = document.getElementById("spot-eta");
  const spotQuote = document.getElementById("spot-quote");
  const spotAuthor = document.getElementById("spot-author");
  const spotMeta = document.getElementById("spot-meta");

  const filterTabs = Array.from(document.querySelectorAll(".wf-tab"));
  const cityDropdownEl = document.getElementById("wall-city-dropdown");
  const reviewsGrid = document.getElementById("reviews-grid");
  const verdictGrid = document.getElementById("verdict-grid");

  // Modal DOM
  const openReviewBtn = document.getElementById("open-review-btn");
  const reviewBackdrop = document.getElementById("review-modal-backdrop");
  const reviewCloseBtn = document.getElementById("review-close-btn");
  const reviewForm = document.getElementById("review-form");
  const rmStarsWrap = document.getElementById("rm-stars");
  const rmStarLabel = document.getElementById("rm-star-label");
  const rmCityPills = document.getElementById("rm-city-pills");
  const rmDishPills = document.getElementById("rm-dish-pills");
  const rmNameInput = document.getElementById("rm-name");
  const rmHeadlineInput = document.getElementById("rm-headline");
  const rmCommentInput = document.getElementById("rm-comment");

  let activeStoryKey = "gurugram";
  let activeFilter = "all";
  let activeCity = "all";
  let motionInitialized = false;

  const draftReview = {
    rating: 5,
    city: "gurugram",
    cityLabel: "CyberHub, Gurugram",
    dishId: "zinger-burger",
  };

  function readStorageJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  let helpfulVotes = readStorageJson(VOTES_KEY, []);
  let userReviews = readStorageJson(USER_REVIEWS_KEY, []);

  const thaila = window.createBunbaazThaila({
    onBagChange: () => renderAllBagControls(),
  });

  function renderCompactAction(itemId, label, extraClass = "btn-add") {
    const item = thaila.getItemById(itemId);
    const name = item ? item.name : "dish";
    const qty = thaila.getItemTotalQty(itemId);
    if (qty > 0) {
      return `
        <div class="stepper" role="group" aria-label="${name} quantity">
          <button type="button" class="stepper-btn" data-rev-dec="${itemId}" aria-label="Decrease ${name}">&minus;</button>
          <span class="stepper-qty">${qty}</span>
          <button type="button" class="stepper-btn" data-rev-inc="${itemId}" aria-label="Increase ${name}">+</button>
        </div>
      `;
    }
    return `<button type="button" class="${extraClass}" data-rev-add="${itemId}">${label}</button>`;
  }

  // =========================================================================
  // ACT 1 — SPOTLIGHT STORIES
  // =========================================================================
  function renderSpotlightStory(animate = false) {
    const story = SPOTLIGHT_STORIES[activeStoryKey];
    if (!story) return;

    if (spotImg) {
      spotImg.src = story.img;
      spotImg.alt = story.alt;
    }
    if (spotEta) spotEta.textContent = story.eta;
    if (spotQuote) spotQuote.textContent = story.quote;
    if (spotAuthor) spotAuthor.textContent = story.author;
    if (spotMeta) spotMeta.textContent = story.meta;

    spotTabs.forEach((t) => {
      const isOn = t.dataset.story === activeStoryKey;
      t.classList.toggle("is-active", isOn);
      t.setAttribute("aria-selected", String(isOn));
    });

    if (animate && window.gsap && !prefersReducedMotion && !isSnapshot) {
      gsap.killTweensOf([spotImg, spotQuote]);
      gsap.fromTo(
        [spotImg, spotQuote],
        { opacity: 0.45, y: 6 },
        { opacity: 1, y: 0, duration: 0.32, stagger: 0.04, ease: "power2.out", clearProps: "transform,opacity" }
      );
    }
  }

  Object.values(SPOTLIGHT_STORIES).forEach((s) => {
    const pre = new Image();
    pre.src = s.img;
  });

  spotTabs.forEach((tab, idx) => {
    tab.addEventListener("click", () => {
      const next = tab.dataset.story;
      if (next && next !== activeStoryKey) {
        activeStoryKey = next;
        renderSpotlightStory(true);
      }
    });

    tab.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        const dir = e.key === "ArrowRight" ? 1 : -1;
        const nextTab = spotTabs[(idx + dir + spotTabs.length) % spotTabs.length];
        nextTab.focus();
        nextTab.click();
      }
    });
  });

  // =========================================================================
  // ACT 2 — FILTERABLE REVIEW WALL
  // =========================================================================
  function getVisibleReviews() {
    const combined = [...userReviews, ...SEED_REVIEWS];
    return combined.filter((r) => {
      if (activeCity !== "all" && r.city !== activeCity) return false;
      if (activeFilter === "five" && r.rating < 4.95) return false;
      if (activeFilter === "latenight" && !r.lateNight) return false;
      if (activeFilter === "photos" && !r.photo) return false;
      return true;
    });
  }

  function renderReviewsWall() {
    if (!reviewsGrid) return;
    const list = getVisibleReviews();

    if (!list.length) {
      reviewsGrid.innerHTML = `
        <div class="wall-empty">
          <h3>NO REVIEWS MATCH THIS COMBO</h3>
          <p>Try switching back to All Cities or All Reviews to see every tawa verdict.</p>
          <button type="button" class="btn-order-dish" id="wall-reset-btn">SHOW ALL REVIEWS</button>
        </div>
      `;
      return;
    }

    reviewsGrid.innerHTML = list
      .map((rev) => {
        const voted = helpfulVotes.includes(rev.id);
        const helpCount = rev.helpful + (voted ? 1 : 0);
        const photoHtml = rev.photo
          ? `<div class="rc-photo"><img src="${rev.photo}" alt="${rev.title}" loading="lazy" /></div>`
          : `<div class="rc-quote-banner"><span>VERIFIED TAWA DROP</span><strong>${rev.rating.toFixed(1)} / 5.0</strong></div>`;
        const newTag = rev.isNew ? `<span class="rc-new-chip">NEW</span>` : "";

        return `
          <article class="rev-card ${rev.isNew ? "is-new" : ""} ${!rev.photo ? "is-text-only" : ""}">
            <div class="rc-head">
              <div class="rc-user">
                <strong>${rev.name} ${newTag}</strong>
                <span>${rev.place}</span>
              </div>
              <span class="rc-star-badge">${rev.rating.toFixed(1)} &#9733;</span>
            </div>
            ${photoHtml}
            <h3 class="rc-title">${rev.title}</h3>
            <p class="rc-body">${rev.body}</p>
            <div class="rc-foot">
              <button type="button" class="btn-helpful ${voted ? "is-voted" : ""}" data-vote-id="${rev.id}" aria-pressed="${voted}">
                &#128293; Helpful (${helpCount})
              </button>
              ${renderCompactAction(rev.dishId, `+ ORDER ${rev.dishShort}`, "btn-order-dish")}
            </div>
          </article>
        `;
      })
      .join("");
  }

  filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const next = tab.dataset.rfilter;
      if (!next || next === activeFilter) return;
      activeFilter = next;
      filterTabs.forEach((t) => {
        const isOn = t.dataset.rfilter === activeFilter;
        t.classList.toggle("is-active", isOn);
        t.setAttribute("aria-selected", String(isOn));
      });
      renderReviewsWall();
    });
  });

  const cityDropdown = window.createBunbaazDropdown
    ? window.createBunbaazDropdown(cityDropdownEl, {
        onChange: (val) => {
          activeCity = val;
          renderReviewsWall();
        },
      })
    : null;

  function applyCityFilter(cityVal) {
    activeCity = cityVal;
    if (cityDropdown) cityDropdown.setValue(cityVal);
  }

  if (reviewsGrid) {
    reviewsGrid.addEventListener("click", (e) => {
      const resetBtn = e.target.closest("#wall-reset-btn");
      if (resetBtn) {
        activeFilter = "all";
        applyCityFilter("all");
        filterTabs.forEach((t) => {
          const isOn = t.dataset.rfilter === "all";
          t.classList.toggle("is-active", isOn);
          t.setAttribute("aria-selected", String(isOn));
        });
        renderReviewsWall();
        return;
      }

      const voteBtn = e.target.closest("[data-vote-id]");
      if (voteBtn) {
        const id = voteBtn.dataset.voteId;
        if (helpfulVotes.includes(id)) {
          helpfulVotes = helpfulVotes.filter((x) => x !== id);
        } else {
          helpfulVotes.push(id);
          thaila.showToast("Marked helpful!");
        }
        try {
          localStorage.setItem(VOTES_KEY, JSON.stringify(helpfulVotes));
        } catch {}
        renderReviewsWall();
      }
    });
  }

  // =========================================================================
  // ACT 3 — TAWA VERDICTS (TOP RATED MENU ITEMS)
  // =========================================================================
  function renderVerdicts() {
    if (!verdictGrid) return;
    verdictGrid.innerHTML = VERDICT_DISHES.map((v) => {
      const item = thaila.getItemById(v.id);
      if (!item) return "";
      const isVeg = item.diet === "veg";
      const dietClass = isVeg ? "veg" : "nonveg";

      return `
        <article class="verdict-card">
          <div class="verdict-stage">
            <img src="${v.cutout}" alt="${item.name}" loading="lazy" />
            <div class="verdict-top-badges">
              <span class="fssai-pill ${dietClass}"><span class="diet-mark ${dietClass}" aria-hidden="true"></span>${isVeg ? "VEG" : "NON-VEG"}</span>
              <span class="verdict-score-tag">${v.score}</span>
            </div>
          </div>
          <div class="verdict-body">
            <h3 class="verdict-name">${item.name}</h3>
            <p class="verdict-stat">${v.stat}</p>
            <div class="verdict-foot">
              <span class="verdict-price">₹${item.price}</span>
              ${renderCompactAction(item.id, "+ ADD", "btn-add")}
            </div>
          </div>
        </article>
      `;
    }).join("");
  }

  function renderAllBagControls() {
    renderSpotlightStory(false);
    renderReviewsWall();
    renderVerdicts();
  }

  // Shared Cart Controls Inside <main>
  document.querySelector("main").addEventListener("click", (e) => {
    const addBtn = e.target.closest("[data-rev-add]");
    if (addBtn) {
      thaila.addToBag(addBtn.dataset.revAdd, []);
      return;
    }
    const incBtn = e.target.closest("[data-rev-inc]");
    if (incBtn) {
      thaila.adjustItemFromCard(incBtn.dataset.revInc, 1);
      return;
    }
    const decBtn = e.target.closest("[data-rev-dec]");
    if (decBtn) {
      thaila.adjustItemFromCard(decBtn.dataset.revDec, -1);
    }
  });

  // =========================================================================
  // WRITE A REVIEW MODAL
  // =========================================================================
  function syncModalDraftUI() {
    if (rmStarsWrap) {
      rmStarsWrap.querySelectorAll(".rm-star-btn").forEach((btn) => {
        btn.classList.toggle("is-lit", Number(btn.dataset.star) <= draftReview.rating);
      });
    }
    if (rmStarLabel) rmStarLabel.textContent = STAR_HINTS[draftReview.rating] || "5/5 · FULL TADKA";
    if (rmCityPills) {
      rmCityPills.querySelectorAll(".rm-pill").forEach((b) => {
        b.classList.toggle("is-selected", b.dataset.rcity === draftReview.city);
      });
    }
    if (rmDishPills) {
      rmDishPills.querySelectorAll(".rm-pill").forEach((b) => {
        b.classList.toggle("is-selected", b.dataset.rdish === draftReview.dishId);
      });
    }
  }

  function openReviewModal() {
    if (!reviewBackdrop) return;
    syncModalDraftUI();
    reviewBackdrop.classList.add("is-open");
    reviewBackdrop.setAttribute("aria-hidden", "false");
    if (typeof thaila.setOverlayLock === "function") thaila.setOverlayLock(true);
    if (rmNameInput) rmNameInput.focus();
  }

  function closeReviewModal() {
    if (!reviewBackdrop || !reviewBackdrop.classList.contains("is-open")) return;
    reviewBackdrop.classList.remove("is-open");
    reviewBackdrop.setAttribute("aria-hidden", "true");
    if (typeof thaila.setOverlayLock === "function") thaila.setOverlayLock(false);
    if (openReviewBtn) openReviewBtn.focus();
  }

  if (openReviewBtn) openReviewBtn.addEventListener("click", openReviewModal);
  if (reviewCloseBtn) reviewCloseBtn.addEventListener("click", closeReviewModal);
  if (reviewBackdrop) {
    reviewBackdrop.addEventListener("click", (e) => {
      if (e.target === reviewBackdrop) closeReviewModal();
    });
  }

  if (rmStarsWrap) {
    rmStarsWrap.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-star]");
      if (!btn) return;
      draftReview.rating = Number(btn.dataset.star);
      syncModalDraftUI();
    });
  }

  if (rmCityPills) {
    rmCityPills.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-rcity]");
      if (!btn) return;
      draftReview.city = btn.dataset.rcity;
      draftReview.cityLabel = btn.dataset.rlabel;
      syncModalDraftUI();
    });
  }

  if (rmDishPills) {
    rmDishPills.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-rdish]");
      if (!btn) return;
      draftReview.dishId = btn.dataset.rdish;
      syncModalDraftUI();
    });
  }

  if (reviewForm) {
    reviewForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = (rmNameInput ? rmNameInput.value.trim() : "") || "BUNBAAZ FAN";
      const title = (rmHeadlineInput ? rmHeadlineInput.value.trim() : "") || "FRESH OFF THE TAWA";
      const body = (rmCommentInput ? rmCommentInput.value.trim() : "") || "Hot, crunchy, zero drama.";
      const dish = thaila.getItemById(draftReview.dishId);

      const entry = {
        id: `user-rev-${Date.now()}`,
        name: name.toUpperCase(),
        city: draftReview.city,
        place: `${draftReview.cityLabel} · Just now`,
        rating: draftReview.rating,
        lateNight: true,
        photo: null,
        title: title.toUpperCase(),
        body,
        dishId: draftReview.dishId,
        dishShort: dish ? dish.name.split(" ")[0].toUpperCase() : "ZINGER",
        helpful: 0,
        isNew: true,
      };

      userReviews.unshift(entry);
      try {
        localStorage.setItem(USER_REVIEWS_KEY, JSON.stringify(userReviews));
      } catch {}

      reviewForm.reset();
      activeFilter = "all";
      applyCityFilter("all");
      filterTabs.forEach((t) => {
        const isOn = t.dataset.rfilter === "all";
        t.classList.toggle("is-active", isOn);
        t.setAttribute("aria-selected", String(isOn));
      });

      closeReviewModal();
      renderReviewsWall();
      thaila.showToast("Posted live to The BUNBAAZ Wall!");
    });
  }

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && reviewBackdrop && reviewBackdrop.classList.contains("is-open")) {
      closeReviewModal();
    }
  });

  // Initial Paint
  renderSpotlightStory(false);
  renderReviewsWall();
  renderVerdicts();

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
      gsap.from(".rev-hero-stage", {
        y: 22,
        opacity: 0,
        duration: 0.65,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });

      if (hasScrollTrigger) {
        gsap.from(".rev-card", {
          scrollTrigger: { trigger: "#reviews-wall", start: "top 82%", once: true },
          y: 22,
          opacity: 0,
          duration: 0.45,
          stagger: 0.06,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });

        gsap.from(".verdict-card", {
          scrollTrigger: { trigger: "#verdicts", start: "top 82%", once: true },
          y: 24,
          opacity: 0,
          duration: 0.5,
          stagger: 0.07,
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
