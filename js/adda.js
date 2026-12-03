/* ==========================================================================
   BUNBAAZ (बनबाज़) — Part 04: ADDA (असली अड्डा) Controller
   City Switcher, Live Lineup & Secret Drops, Squad Boxes, Booth Booking & Motion
   ========================================================================== */

window.addEventListener("DOMContentLoaded", () => {
  const DATA = window.BUNBAAZ_MENU;
  if (!DATA || typeof window.createBunbaazThaila !== "function") return;

  const RSVP_STORAGE_KEY = "bunbaaz_adda_rsvp_v1";
  const isSnapshot = new URLSearchParams(window.location.search).has("snapshot");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (isSnapshot) document.body.classList.add("is-snapshot");

  // Flagship 3 Cities
  const CITIES = {
    cyberhub: {
      titleHtml: "CYBERHUB <span>ADDA</span>",
      label: "CyberHub, Gurugram",
      hi: "असली अड्डा · गुरुग्राम",
      seal: "3 AM",
      address: "DLF CyberHub Promenade · Open till 03:00 AM",
      photo: "./assets/adda/adda-cyberhub.jpg",
      photoAlt: "BUNBAAZ CyberHub Adda emerald tile booths and open iron tawa grill",
    },
    indiranagar: {
      titleHtml: "12TH MAIN <span>ADDA</span>",
      label: "Indiranagar, Bengaluru",
      hi: "विनाइल नाइट्स · बेंगलुरु",
      seal: "2:30",
      address: "12th Main, HAL 2nd Stage · Open till 02:30 AM",
      photo: "./assets/adda/adda-indiranagar.jpg",
      photoAlt: "BUNBAAZ Indiranagar rooftop burger bar with vinyl deck and brick arches",
    },
    bandra: {
      titleHtml: "PALI HILL <span>ADDA</span>",
      label: "Bandra, Mumbai",
      hi: "मिडनाइट खिड़की · मुंबई",
      seal: "3:30",
      address: "Lane 4, Pali Hill, Bandra West · Open till 03:30 AM",
      photo: "./assets/adda/adda-bandra.jpg",
      photoAlt: "BUNBAAZ Bandra Pali Hill verandah patio and late-night burger window",
    },
  };

  // Act 2 Lineup Cards (Events + Secret Off-Menu Drop)
  const LINEUP_ITEMS = [
    {
      id: "event-vinyl-friday",
      type: "nights",
      kindLabel: "LIVE NIGHT",
      time: "FRI · 09:00 PM",
      city: "INDIRANAGAR + CYBERHUB",
      title: "DESI VINYL & BURGER CLUB",
      desc: "Indie-desi lo-fi sets on dual turntables paired with unlimited masala shikanji toppers at the rooftop pass.",
      image: "./assets/adda/adda-indiranagar.jpg",
      baseGoing: 41,
    },
    {
      id: "event-carrom-late",
      type: "nights",
      kindLabel: "LIVE NIGHT",
      time: "SAT · 11:30 PM",
      city: "BANDRA VERANDAH",
      title: "MIDNIGHT CARROM & CRICKET",
      desc: "Open timber booths, big-screen night highlights, and scorching iron-tawa sliders till 03:30 AM.",
      image: "./assets/adda/adda-bandra.jpg",
      baseGoing: 58,
    },
    {
      id: "bhuna-garlic-smash",
      type: "drops",
      kindLabel: "SECRET DROP",
      time: "LIMITED · 40 / NIGHT",
      city: "ALL FLAGSHIP ADDAS",
      title: "BHUNA GARLIC DOUBLE SMASH",
      desc: "Off-menu double chicken smash basted in roasted lehsun butter & aged cheddar melt. Orderable only right here.",
      image: "./assets/bestsellers/spicy-chicken-cutout.png",
      menuId: "bhuna-garlic-smash",
    },
  ];

  // Act 3 Squad & Party Boxes
  const SQUAD_BOXES = [
    {
      id: "adda-two-tango",
      diet: "veg",
      tag: "SAVE ₹59",
      collageClass: "is-pair",
      cutouts: [
        "./assets/bestsellers/veg-cheese-cutout.png",
        "./assets/bestsellers/veg-paneer-cutout.png",
      ],
    },
    {
      id: "adda-squad-box",
      diet: "nonveg",
      tag: "4X FEAST",
      collageClass: "is-quartet",
      cutouts: [
        "./assets/bestsellers/zinger-cutout.png",
        "./assets/bestsellers/chicken-egg-cutout.png",
        "./assets/bestsellers/potato-wedges-cutout.png",
      ],
    },
    {
      id: "adda-midnight-munch",
      diet: "nonveg",
      tag: "TILL 3 AM",
      collageClass: "is-combo",
      cutouts: [
        "./assets/bestsellers/chicken-schezwan-cutout.png",
        "./assets/bestsellers/potato-wedges-cutout.png",
      ],
    },
  ];

  // DOM References
  const cityChips = Array.from(document.querySelectorAll(".city-chip"));
  const cityTitle = document.getElementById("city-title");
  const cityHi = document.getElementById("city-hi");
  const cityAddress = document.getElementById("city-address");
  const cityPhoto = document.getElementById("city-photo");
  const sealTop = document.getElementById("seal-top");

  const lineupTabs = Array.from(document.querySelectorAll(".lf-tab"));
  const lineupGrid = document.getElementById("lineup-grid");
  const squadGrid = document.getElementById("squad-grid");

  // Booth Modal DOM
  const openBoothBtn = document.getElementById("open-booth-btn");
  const boothBackdrop = document.getElementById("booth-modal-backdrop");
  const boothCloseBtn = document.getElementById("booth-close-btn");
  const bmSubCity = document.getElementById("bm-sub-city");
  const boothForm = document.getElementById("booth-form");
  const boothPassView = document.getElementById("booth-pass-view");
  const bmPassCode = document.getElementById("bm-pass-code");
  const bmPassTitle = document.getElementById("bm-pass-title");
  const bmPassDetail = document.getElementById("bm-pass-detail");
  const boothDoneBtn = document.getElementById("booth-done-btn");
  const boothGuestName = document.getElementById("booth-guest-name");

  let activeCityKey = "cyberhub";
  let activeLineupFilter = "all";
  let motionInitialized = false;

  const boothState = {
    city: "CyberHub, Gurugram",
    size: "4 Guests",
    slot: "09:30 PM",
  };

  function loadRsvps() {
    try {
      const raw = localStorage.getItem(RSVP_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  let savedRsvps = loadRsvps();

  const thaila = window.createBunbaazThaila({
    onBagChange: () => renderDynamicQuantities(),
  });

  function renderQtyOrAdd(itemId, qty, label) {
    const item = thaila.getItemById(itemId);
    const name = item ? item.name : "item";
    if (qty > 0) {
      return `
        <div class="stepper" role="group" aria-label="${name} quantity">
          <button type="button" class="stepper-btn" data-adda-dec="${itemId}" aria-label="Decrease ${name}">&minus;</button>
          <span class="stepper-qty">${qty}</span>
          <button type="button" class="stepper-btn" data-adda-inc="${itemId}" aria-label="Increase ${name}">+</button>
        </div>
      `;
    }
    return `<button type="button" class="btn-add" data-adda-add="${itemId}">${label}</button>`;
  }

  // =========================================================================
  // ACT 1: FLAGSHIP CITY SWITCHER
  // =========================================================================
  function renderCityHero(animate = false) {
    const city = CITIES[activeCityKey];
    if (!city) return;

    if (cityTitle) cityTitle.innerHTML = city.titleHtml;
    if (cityHi) cityHi.textContent = city.hi;
    if (cityAddress) cityAddress.textContent = city.address;
    if (cityPhoto) {
      cityPhoto.src = city.photo;
      cityPhoto.alt = city.photoAlt;
    }
    if (sealTop) sealTop.textContent = city.seal;

    cityChips.forEach((btn) => {
      const isOn = btn.dataset.city === activeCityKey;
      btn.classList.toggle("is-active", isOn);
      btn.setAttribute("aria-selected", String(isOn));
    });

    if (animate && window.gsap && !prefersReducedMotion && !isSnapshot) {
      gsap.fromTo(
        cityPhoto,
        { scale: 1.07, opacity: 0.55 },
        { scale: 1, opacity: 1, duration: 0.45, ease: "power2.out", clearProps: "transform,opacity" }
      );
      gsap.fromTo(
        [cityTitle, cityHi],
        { y: 10, opacity: 0.35 },
        { y: 0, opacity: 1, duration: 0.3, stagger: 0.04, ease: "power2.out", clearProps: "transform,opacity" }
      );
    }
  }

  cityChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const next = chip.dataset.city;
      if (next && next !== activeCityKey) {
        activeCityKey = next;
        renderCityHero(true);
      }
    });
  });

  // =========================================================================
  // ACT 2: ADDA LINEUP & SECRET DROP
  // =========================================================================
  function renderLineup() {
    if (!lineupGrid) return;
    const filtered = LINEUP_ITEMS.filter((item) => activeLineupFilter === "all" || item.type === activeLineupFilter);

    lineupGrid.innerHTML = filtered
      .map((entry) => {
        if (entry.type === "drops") {
          const item = thaila.getItemById(entry.menuId);
          const qty = thaila.getItemTotalQty(entry.menuId);
          return `
            <article class="lineup-card is-drop-card">
              <div class="lc-media">
                <img src="${entry.image}" alt="${entry.title}" />
                <div class="lc-badge-row">
                  <span class="lc-kind-pill">${entry.kindLabel}</span>
                  <span class="lc-time-pill">${entry.time}</span>
                </div>
              </div>
              <div class="lc-body">
                <span class="lc-city-line">${entry.city}</span>
                <h3 class="lc-title">${entry.title}</h3>
                <p class="lc-desc">${entry.desc}</p>
                <div class="lc-foot">
                  <div class="drop-price-group">
                    <span class="drop-price">₹${item ? item.price : 179}</span>
                    <button type="button" class="drop-custom-btn" data-open-custom="${entry.menuId}">Customize</button>
                  </div>
                  ${renderQtyOrAdd(entry.menuId, qty, "+ ADD DROP")}
                </div>
              </div>
            </article>
          `;
        }

        const isSaved = savedRsvps.includes(entry.id);
        const count = entry.baseGoing + (isSaved ? 1 : 0);
        return `
          <article class="lineup-card">
            <div class="lc-media">
              <img src="${entry.image}" alt="${entry.title}" />
              <div class="lc-badge-row">
                <span class="lc-kind-pill">${entry.kindLabel}</span>
                <span class="lc-time-pill">${entry.time}</span>
              </div>
            </div>
            <div class="lc-body">
              <span class="lc-city-line">${entry.city}</span>
              <h3 class="lc-title">${entry.title}</h3>
              <p class="lc-desc">${entry.desc}</p>
              <div class="lc-foot">
                <span class="lc-count">${count} crew going</span>
                <button type="button" class="btn-rsvp ${isSaved ? "is-saved" : ""}" data-rsvp="${entry.id}">
                  ${isSaved ? "✓ SPOT SAVED" : "RSVP FREE"}
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  lineupTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const next = tab.dataset.lfilter;
      if (!next || next === activeLineupFilter) return;
      activeLineupFilter = next;
      lineupTabs.forEach((t) => {
        const isOn = t.dataset.lfilter === activeLineupFilter;
        t.classList.toggle("is-active", isOn);
        t.setAttribute("aria-selected", String(isOn));
      });
      renderLineup();
    });
  });

  if (lineupGrid) {
    lineupGrid.addEventListener("click", (e) => {
      const rsvpBtn = e.target.closest("[data-rsvp]");
      if (!rsvpBtn) return;
      const id = rsvpBtn.dataset.rsvp;
      if (savedRsvps.includes(id)) {
        savedRsvps = savedRsvps.filter((x) => x !== id);
        thaila.showToast("RSVP removed");
      } else {
        savedRsvps.push(id);
        thaila.showToast("Spot saved! Show name at the Adda door.");
      }
      try {
        localStorage.setItem(RSVP_STORAGE_KEY, JSON.stringify(savedRsvps));
      } catch {}
      renderLineup();
    });
  }

  // =========================================================================
  // ACT 3: SQUAD & PARTY BOXES
  // =========================================================================
  function renderSquadBoxes() {
    if (!squadGrid) return;
    squadGrid.innerHTML = SQUAD_BOXES.map((box) => {
      const item = thaila.getItemById(box.id);
      if (!item) return "";
      const qty = thaila.getItemTotalQty(item.id);
      const isVeg = item.diet === "veg";
      const dietClass = isVeg ? "veg" : "nonveg";

      return `
        <article class="squad-card">
          <div class="squad-stage">
            <div class="squad-collage ${box.collageClass}">
              ${box.cutouts.map((src) => `<img src="${src}" alt="" loading="lazy" />`).join("")}
            </div>
            <div class="squad-pill-top">
              <span class="fssai-pill ${dietClass}"><span class="diet-mark ${dietClass}" aria-hidden="true"></span>${isVeg ? "VEG" : "NON-VEG"}</span>
              <span class="squad-save-tag">${box.tag}</span>
            </div>
          </div>
          <div class="squad-body">
            <h3 class="squad-title-sm">${item.name}</h3>
            <p class="squad-desc">${item.desc}</p>
            <div class="squad-foot">
              <span class="squad-price">₹${item.price}</span>
              ${renderQtyOrAdd(item.id, qty, "+ ADD TO THAILA")}
            </div>
          </div>
        </article>
      `;
    }).join("");
  }

  function renderDynamicQuantities() {
    renderLineup();
    renderSquadBoxes();
  }

  // Cart & Customize delegated actions inside <main>
  document.querySelector("main").addEventListener("click", (e) => {
    const addBtn = e.target.closest("[data-adda-add]");
    if (addBtn) {
      thaila.addToBag(addBtn.dataset.addaAdd, []);
      return;
    }
    const incBtn = e.target.closest("[data-adda-inc]");
    if (incBtn) {
      thaila.adjustItemFromCard(incBtn.dataset.addaInc, 1);
      return;
    }
    const decBtn = e.target.closest("[data-adda-dec]");
    if (decBtn) {
      thaila.adjustItemFromCard(decBtn.dataset.addaDec, -1);
      return;
    }
    const customBtn = e.target.closest("[data-open-custom]");
    if (customBtn) {
      thaila.openCustomModal(customBtn.dataset.openCustom);
    }
  });

  // =========================================================================
  // BOOTH BOOKING MODAL
  // =========================================================================
  function syncBoothPills() {
    document.querySelectorAll("#bm-city-pills .bm-pill").forEach((b) => {
      b.classList.toggle("is-selected", b.dataset.bcity === boothState.city);
    });
    document.querySelectorAll("#bm-size-pills .bm-pill").forEach((b) => {
      b.classList.toggle("is-selected", b.dataset.bsize === boothState.size);
    });
    document.querySelectorAll("#bm-slot-pills .bm-pill").forEach((b) => {
      b.classList.toggle("is-selected", b.dataset.bslot === boothState.slot);
    });
    if (bmSubCity) {
      bmSubCity.textContent = `${boothState.city} · Hold booth for 15 min free`;
    }
  }

  function openBoothModal() {
    if (!boothBackdrop) return;
    const activeCity = CITIES[activeCityKey];
    if (activeCity) boothState.city = activeCity.label;
    syncBoothPills();
    if (boothForm) boothForm.hidden = false;
    if (boothPassView) boothPassView.hidden = true;
    boothBackdrop.classList.add("is-open");
    boothBackdrop.setAttribute("aria-hidden", "false");
    if (typeof thaila.setOverlayLock === "function") thaila.setOverlayLock(true);
    if (boothGuestName) boothGuestName.focus();
  }

  function closeBoothModal() {
    if (!boothBackdrop || !boothBackdrop.classList.contains("is-open")) return;
    boothBackdrop.classList.remove("is-open");
    boothBackdrop.setAttribute("aria-hidden", "true");
    if (typeof thaila.setOverlayLock === "function") thaila.setOverlayLock(false);
    if (openBoothBtn) openBoothBtn.focus();
  }

  if (openBoothBtn) openBoothBtn.addEventListener("click", openBoothModal);
  if (boothCloseBtn) boothCloseBtn.addEventListener("click", closeBoothModal);
  if (boothDoneBtn) boothDoneBtn.addEventListener("click", closeBoothModal);
  if (boothBackdrop) {
    boothBackdrop.addEventListener("click", (e) => {
      if (e.target === boothBackdrop) closeBoothModal();
    });
    boothBackdrop.addEventListener("click", (e) => {
      const cityBtn = e.target.closest("[data-bcity]");
      if (cityBtn) {
        boothState.city = cityBtn.dataset.bcity;
        syncBoothPills();
        return;
      }
      const sizeBtn = e.target.closest("[data-bsize]");
      if (sizeBtn) {
        boothState.size = sizeBtn.dataset.bsize;
        syncBoothPills();
        return;
      }
      const slotBtn = e.target.closest("[data-bslot]");
      if (slotBtn) {
        boothState.slot = slotBtn.dataset.bslot;
        syncBoothPills();
      }
    });
  }

  if (boothForm) {
    boothForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const guest = (boothGuestName ? boothGuestName.value.trim() : "") || "Guest";
      const code = Math.floor(100 + Math.random() * 899);
      if (bmPassCode) bmPassCode.textContent = `ADDA PASS #BNZ-${code}`;
      if (bmPassTitle) bmPassTitle.textContent = `BOOTH HELD FOR ${guest.toUpperCase()}`;
      if (bmPassDetail) bmPassDetail.textContent = `${boothState.size} · ${boothState.city} · ${boothState.slot}`;
      boothForm.hidden = true;
      if (boothPassView) boothPassView.hidden = false;
      thaila.showToast(`Booth locked at ${boothState.city}!`);
    });
  }

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && boothBackdrop && boothBackdrop.classList.contains("is-open")) {
      closeBoothModal();
    }
  });

  // Initial Paint
  renderCityHero(false);
  renderLineup();
  renderSquadBoxes();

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
      gsap.from(".adda-hero-stage", {
        y: 22,
        opacity: 0,
        duration: 0.65,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });

      gsap.from(".adda-late-seal", {
        scale: 0,
        rotation: 26,
        duration: 0.6,
        delay: 0.25,
        ease: "back.out(1.7)",
        clearProps: "scale",
      });

      if (hasScrollTrigger) {
        gsap.from(".lineup-card", {
          scrollTrigger: { trigger: "#lineup", start: "top 82%", once: true },
          y: 24,
          opacity: 0,
          duration: 0.5,
          stagger: 0.07,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });

        gsap.from(".squad-card", {
          scrollTrigger: { trigger: "#squad-boxes", start: "top 82%", once: true },
          y: 26,
          opacity: 0,
          duration: 0.55,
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
