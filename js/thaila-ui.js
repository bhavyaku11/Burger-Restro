/* ==========================================================================
   BUNBAAZ (बनबाज़) — Shared Thaila Bag, Customize Modal & Chrome UI Controller
   Reused identically by menu.html and bestsellers.html (Zero Duplication)
   ========================================================================== */

(function () {
  const BAG_STORAGE_KEY = "bunbaaz_thaila_v1";

  window.createBunbaazThaila = function createBunbaazThaila(options = {}) {
    const DATA = window.BUNBAAZ_MENU;
    if (!DATA) return null;

    const isSnapshot = new URLSearchParams(window.location.search).has("snapshot");
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const onBagChange = typeof options.onBagChange === "function" ? options.onBagChange : () => {};
    const getPureVeg = typeof options.getPureVeg === "function" ? options.getPureVeg : () => false;
    const emptyMenuHref = typeof options.emptyMenuHref === "string" ? options.emptyMenuHref : "";

    const header = document.getElementById("site-header");
    const navToggle = document.getElementById("nav-toggle");
    const mobileDrawer = document.getElementById("mobile-drawer");
    const toastEl = document.getElementById("site-toast");

    const openBagBtn = document.getElementById("open-bag-btn");
    const navBagLabel = document.getElementById("nav-bag-label");
    const navBagCount = document.getElementById("nav-bag-count");
    const mobileBagBar = document.getElementById("mobile-bag-bar");
    const mbbSummary = document.getElementById("mbb-summary");
    const mbbOpenBtn = document.getElementById("mbb-open-btn");

    const bagBackdrop = document.getElementById("bag-drawer-backdrop");
    const closeBagBtn = document.getElementById("close-bag-btn");
    const bdHeadSub = document.getElementById("bd-head-sub");
    const bdProgress = document.getElementById("bd-progress");
    const bdProgMsg = document.getElementById("bd-prog-msg");
    const bdProgRatio = document.getElementById("bd-prog-ratio");
    const bdBarFill = document.getElementById("bd-bar-fill");
    const bdBody = document.getElementById("bd-body");
    const bdFoot = document.getElementById("bd-foot");

    const promoForm = document.getElementById("promo-form");
    const promoInput = document.getElementById("promo-input");
    const promoAppliedChip = document.getElementById("promo-applied-chip");
    const promoAppliedText = document.getElementById("promo-applied-text");
    const promoRemoveBtn = document.getElementById("promo-remove-btn");

    const billSubtotal = document.getElementById("bill-subtotal");
    const billDiscountRow = document.getElementById("bill-discount-row");
    const billDiscountLabel = document.getElementById("bill-discount-label");
    const billDiscountVal = document.getElementById("bill-discount-val");
    const billDelivery = document.getElementById("bill-delivery");
    const billTotal = document.getElementById("bill-total");
    const placeOrderBtn = document.getElementById("place-order-btn");
    const placeOrderTotal = document.getElementById("place-order-total");

    const customBackdrop = document.getElementById("custom-modal-backdrop");
    const customCloseBtn = document.getElementById("custom-modal-close");
    const cmImg = document.getElementById("cm-img");
    const cmFssai = document.getElementById("cm-fssai");
    const cmTitle = document.getElementById("custom-modal-title");
    const cmDesc = document.getElementById("cm-desc");
    const cmAddonsList = document.getElementById("cm-addons-list");
    const cmSubmitBtn = document.getElementById("cm-submit-btn");
    const cmTotalPrice = document.getElementById("cm-total-price");

    const sharedState = {
      bag: loadBag(),
      promoCode: null,
      confirmedOrder: null,
      customItemId: null,
    };

    let lenisInstance = null;
    let toastTimer = null;
    let lastFocusedBeforeOverlay = null;
    let isOverlayLocked = false;
    let lockedScrollY = 0;

    function loadBag() {
      try {
        const raw = localStorage.getItem(BAG_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }

    function saveBag() {
      try {
        localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(sharedState.bag));
      } catch {}
    }

    function getItemById(id) {
      return DATA.ITEMS.find((it) => it.id === id) || null;
    }

    function makeBagKey(itemId, addonIds = []) {
      const sorted = [...addonIds].sort();
      return sorted.length ? `${itemId}__${sorted.join(",")}` : itemId;
    }

    function getAddonsMeta(addonIds = []) {
      return addonIds.map((aid) => DATA.ADDONS.find((a) => a.id === aid)).filter(Boolean);
    }

    function getUnitPrice(item, addonIds = []) {
      const addonsSum = getAddonsMeta(addonIds).reduce((s, a) => s + a.price, 0);
      return item.price + addonsSum;
    }

    function getItemTotalQty(itemId) {
      return sharedState.bag
        .filter((entry) => entry.itemId === itemId)
        .reduce((sum, entry) => sum + entry.qty, 0);
    }

    function getBagStats() {
      let count = 0;
      let subtotal = 0;
      for (const entry of sharedState.bag) {
        const item = getItemById(entry.itemId);
        if (!item) continue;
        count += entry.qty;
        subtotal += getUnitPrice(item, entry.addons) * entry.qty;
      }

      let discount = 0;
      let promoMeta = null;
      if (sharedState.promoCode && DATA.PROMOS[sharedState.promoCode]) {
        const p = DATA.PROMOS[sharedState.promoCode];
        if (!p.minSubtotal || subtotal >= p.minSubtotal) {
          promoMeta = p;
          discount = p.type === "percent" ? Math.round((subtotal * p.value) / 100) : Math.min(p.value, subtotal);
        } else {
          sharedState.promoCode = null;
        }
      }

      const total = Math.max(0, subtotal - discount);
      const freeDelivery = subtotal >= DATA.FREE_DELIVERY_THRESHOLD;
      const remainingForFree = Math.max(0, DATA.FREE_DELIVERY_THRESHOLD - subtotal);

      return { count, subtotal, discount, promoMeta, total, freeDelivery, remainingForFree };
    }

    function showToast(msg) {
      if (!toastEl) return;
      toastEl.textContent = msg;
      toastEl.classList.add("is-visible");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 2200);
    }

    function setDrawerOpen(open) {
      if (!mobileDrawer || !navToggle) return;
      mobileDrawer.classList.toggle("is-open", open);
      navToggle.setAttribute("aria-expanded", String(open));
      mobileDrawer.setAttribute("aria-hidden", String(!open));
    }

    // Strict overlay scroll lock (locks document + Lenis + wheel/touch/keyboard chaining)
    function getOverlayScrollHost(target) {
      if (!(target instanceof Element)) return null;
      return target.closest(".bd-body, .custom-modal, .booth-modal, .review-modal");
    }

    function blockBackgroundWheel(e) {
      if (!isOverlayLocked) return;
      const scrollHost = getOverlayScrollHost(e.target);
      if (!scrollHost || scrollHost.scrollHeight <= scrollHost.clientHeight + 1) {
        e.preventDefault();
        return;
      }
      const atTop = scrollHost.scrollTop <= 0 && e.deltaY < 0;
      const atBottom =
        scrollHost.scrollTop + scrollHost.clientHeight >= scrollHost.scrollHeight - 1 && e.deltaY > 0;
      if (atTop || atBottom) e.preventDefault();
    }

    function blockBackgroundTouch(e) {
      if (!isOverlayLocked) return;
      const scrollHost = getOverlayScrollHost(e.target);
      if (!scrollHost || scrollHost.scrollHeight <= scrollHost.clientHeight + 1) {
        e.preventDefault();
      }
    }

    function blockBackgroundKeys(e) {
      if (!isOverlayLocked) return;
      const targetEl = e.target instanceof Element ? e.target : null;
      if (targetEl && targetEl.matches("input, textarea, select")) return;
      if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(e.key)) {
        if (e.key === " " && targetEl && targetEl.matches("button, a, [role='button']")) return;
        e.preventDefault();
      }
    }

    window.addEventListener("wheel", blockBackgroundWheel, { passive: false });
    window.addEventListener("touchmove", blockBackgroundTouch, { passive: false });
    window.addEventListener("keydown", blockBackgroundKeys);

    function setOverlayLock(locked) {
      if (locked === isOverlayLocked) return;
      isOverlayLocked = locked;

      if (locked) {
        lockedScrollY = window.scrollY;
        const scrollbarGap = window.innerWidth - document.documentElement.clientWidth;
        document.documentElement.classList.add("has-overlay");
        document.body.classList.add("has-overlay");
        if (scrollbarGap > 0) {
          document.body.style.paddingRight = `${scrollbarGap}px`;
        }
        if (lenisInstance) lenisInstance.stop();
      } else {
        document.documentElement.classList.remove("has-overlay");
        document.body.classList.remove("has-overlay");
        document.body.style.paddingRight = "";
        if (lenisInstance) lenisInstance.start();
        window.scrollTo(0, lockedScrollY);
      }
    }

    if (bdBody) bdBody.setAttribute("data-lenis-prevent", "");
    const customModalBox = customBackdrop ? customBackdrop.querySelector(".custom-modal") : null;
    if (customModalBox) customModalBox.setAttribute("data-lenis-prevent", "");
    const boothModalBox = document.querySelector(".booth-modal");
    if (boothModalBox) boothModalBox.setAttribute("data-lenis-prevent", "");
    const reviewModalBox = document.querySelector(".review-modal");
    if (reviewModalBox) reviewModalBox.setAttribute("data-lenis-prevent", "");

    function pulseBagCount() {
      if (window.gsap && !prefersReducedMotion && !isSnapshot && navBagCount) {
        gsap.fromTo(
          navBagCount,
          { scale: 1.38 },
          { scale: 1, duration: 0.42, ease: "elastic.out(1, 0.45)", clearProps: "transform" }
        );
      }
    }

    function addToBag(itemId, addonIds = []) {
      const item = getItemById(itemId);
      if (!item) return;
      sharedState.confirmedOrder = null;

      const key = makeBagKey(itemId, addonIds);
      const existing = sharedState.bag.find((e) => e.key === key);
      if (existing) {
        existing.qty += 1;
      } else {
        sharedState.bag.push({ key, itemId, addons: [...addonIds].sort(), qty: 1 });
      }
      saveBag();
      onBagChange();
      renderBagUI();
      pulseBagCount();
      showToast(`Added ${item.name} to your Thaila!`);
    }

    function adjustBagEntry(key, delta) {
      const idx = sharedState.bag.findIndex((e) => e.key === key);
      if (idx === -1) return;
      sharedState.bag[idx].qty += delta;
      if (sharedState.bag[idx].qty <= 0) {
        sharedState.bag.splice(idx, 1);
      }
      saveBag();
      onBagChange();
      renderBagUI();
    }

    function adjustItemFromCard(itemId, delta) {
      if (delta > 0) {
        addToBag(itemId, []);
        return;
      }
      for (let i = sharedState.bag.length - 1; i >= 0; i--) {
        if (sharedState.bag[i].itemId === itemId) {
          adjustBagEntry(sharedState.bag[i].key, -1);
          return;
        }
      }
    }

    function renderBagUI() {
      const stats = getBagStats();

      if (navBagCount) navBagCount.textContent = String(stats.count);
      if (navBagLabel) navBagLabel.textContent = stats.count > 0 ? `BAG · ₹${stats.total}` : "THAILA";

      if (mobileBagBar && mbbSummary) {
        const showBar = stats.count > 0;
        mobileBagBar.hidden = !showBar;
        document.body.classList.toggle("has-bag-bar", showBar);
        if (showBar) {
          const lbl = stats.count === 1 ? "1 item" : `${stats.count} items`;
          mbbSummary.textContent = `${lbl} · ₹${stats.total}`;
        }
      }

      if (bdHeadSub) {
        bdHeadSub.textContent = sharedState.confirmedOrder
          ? `Order #${sharedState.confirmedOrder.id} locked in`
          : `${stats.count} ${stats.count === 1 ? "item" : "items"} · Ready in 12 min hot`;
      }

      if (bdProgress && bdProgMsg && bdProgRatio && bdBarFill) {
        bdProgress.hidden = Boolean(sharedState.confirmedOrder);
        const pct = Math.min(100, Math.round((stats.subtotal / DATA.FREE_DELIVERY_THRESHOLD) * 100));
        bdBarFill.style.width = `${pct}%`;
        bdProgRatio.textContent = `₹${stats.subtotal} / ₹${DATA.FREE_DELIVERY_THRESHOLD}`;
        if (stats.freeDelivery) {
          bdProgMsg.innerHTML = `<span class="unlocked">FREE tawa delivery unlocked!</span>`;
        } else {
          bdProgMsg.innerHTML = `Add <b>₹${stats.remainingForFree} more</b> for FREE delivery`;
        }
      }

      if (!bdBody) return;

      if (sharedState.confirmedOrder) {
        if (bdFoot) bdFoot.hidden = true;
        bdBody.innerHTML = `
          <div class="order-confirmed">
            <span class="oc-badge">ORDER #${sharedState.confirmedOrder.id} CONFIRMED</span>
            <h3 class="oc-title">TAWA IS FIRING UP!</h3>
            <p class="oc-hi" lang="hi">गरमा-गरम, बस 12 मिनट में।</p>
            <p style="font-size:0.82rem;color:var(--text-muted)">
              ${sharedState.confirmedOrder.count} ${sharedState.confirmedOrder.count === 1 ? "item" : "items"} &middot; Total Paid <strong>₹${sharedState.confirmedOrder.total}</strong> (Frontend Demo)
            </p>
            <div class="oc-tracker">
              <div class="oc-step is-done"><span class="oc-dot"></span><span>01 &middot; Order locked in 3 taps</span></div>
              <div class="oc-step is-live"><span class="oc-dot"></span><span>02 &middot; Iron tawa searing fresh masala</span></div>
              <div class="oc-step"><span class="oc-dot"></span><span>03 &middot; Out piping hot &mdash; ETA 12 min</span></div>
            </div>
            <button type="button" class="oc-more-btn" id="order-more-btn">ORDER MORE</button>
          </div>
        `;
        const moreBtn = document.getElementById("order-more-btn");
        if (moreBtn) {
          moreBtn.addEventListener("click", () => {
            sharedState.confirmedOrder = null;
            renderBagUI();
            closeBagDrawer();
          });
        }
        return;
      }

      if (!sharedState.bag.length) {
        if (bdFoot) bdFoot.hidden = true;
        const emptyCta = emptyMenuHref
          ? `<a href="${emptyMenuHref}" class="oc-more-btn">EXPLORE THE MENU &rarr;</a>`
          : "";
        bdBody.innerHTML = `
          <div class="bag-empty">
            <span class="bag-empty-hi" lang="hi">भूख लगी है?</span>
            <h3>Your Thaila is Empty</h3>
            <p>${emptyMenuHref ? "Pick any Veg burger, Non-Veg stack, or crispy Chakhna from The Menu to load your Thaila." : "Tap <strong>+ ADD</strong> on any Veg burger, Non-Veg stack, or crispy Chakhna to get started."}</p>
            ${emptyCta}
          </div>
        `;
        return;
      }

      if (bdFoot) bdFoot.hidden = false;

      const itemsHtml = sharedState.bag
        .map((entry) => {
          const item = getItemById(entry.itemId);
          if (!item) return "";
          const addons = getAddonsMeta(entry.addons);
          const modText = addons.length
            ? addons.map((a) => `+ ${a.label} (₹${a.price})`).join(", ")
            : item.diet === "veg"
              ? "Fresh veg · Tawa hot"
              : "Fresh non-veg · Tawa hot";
          const linePrice = getUnitPrice(item, entry.addons) * entry.qty;
          return `
            <div class="bag-item">
              <img src="${item.image}" alt="${item.name}" class="bag-thumb" />
              <div class="bag-info">
                <div class="bag-item-name">${item.name}</div>
                <div class="bag-item-mod">${modText}</div>
                <div class="bag-item-price">₹${linePrice}</div>
              </div>
              <div class="stepper" role="group" aria-label="${item.name} quantity">
                <button type="button" class="stepper-btn" data-bag-dec="${entry.key}" aria-label="Remove one ${item.name}">&minus;</button>
                <span class="stepper-qty">${entry.qty}</span>
                <button type="button" class="stepper-btn" data-bag-inc="${entry.key}" aria-label="Add one ${item.name}">+</button>
              </div>
            </div>
          `;
        })
        .join("");

      const bagItemIds = new Set(sharedState.bag.map((e) => e.itemId));
      const pureVegOn = getPureVeg();
      const upsellCandidate = DATA.ITEMS.find(
        (i) => i.category === "snacks" && !bagItemIds.has(i.id) && (!pureVegOn || i.diet === "veg")
      );
      const upsellHtml = upsellCandidate
        ? `
          <div class="upsell-box">
            <div class="upsell-label">PAIR WITH CHAKHNA?</div>
            <div class="upsell-row">
              <div class="upsell-left">
                <img src="${upsellCandidate.image}" alt="${upsellCandidate.name}" />
                <div>
                  <div class="upsell-name">${upsellCandidate.name}</div>
                  <div class="upsell-price">₹${upsellCandidate.price}</div>
                </div>
              </div>
              <button type="button" class="upsell-btn" data-upsell-add="${upsellCandidate.id}">+ ADD</button>
            </div>
          </div>
        `
        : "";

      bdBody.innerHTML = itemsHtml + upsellHtml;

      if (stats.promoMeta && sharedState.promoCode) {
        promoAppliedChip.hidden = false;
        promoAppliedText.textContent = stats.promoMeta.label;
        billDiscountRow.hidden = false;
        billDiscountLabel.textContent = `Promo (${sharedState.promoCode})`;
        billDiscountVal.textContent = `-₹${stats.discount}`;
      } else {
        promoAppliedChip.hidden = true;
        billDiscountRow.hidden = true;
      }

      billSubtotal.textContent = `₹${stats.subtotal}`;
      billDelivery.textContent = stats.freeDelivery ? "FREE" : "₹25";
      const grandTotal = stats.total + (stats.freeDelivery ? 0 : 25);
      billTotal.textContent = `₹${grandTotal}`;
      placeOrderTotal.textContent = `₹${grandTotal} →`;
    }

    function updateCustomModalPrice() {
      const item = getItemById(sharedState.customItemId);
      if (!item || !cmAddonsList) return;
      const checked = Array.from(cmAddonsList.querySelectorAll("input:checked")).map((i) => i.value);
      const total = getUnitPrice(item, checked);
      if (cmTotalPrice) cmTotalPrice.textContent = `₹${total}`;
    }

    function openCustomModal(itemId) {
      const item = getItemById(itemId);
      if (!item || !customBackdrop) return;
      sharedState.customItemId = itemId;
      lastFocusedBeforeOverlay = document.activeElement;

      const isVeg = item.diet === "veg";
      cmImg.src = item.image;
      cmImg.alt = item.name;
      cmFssai.className = `fssai-pill ${isVeg ? "veg" : "nonveg"}`;
      cmFssai.innerHTML = `<span class="diet-mark ${isVeg ? "veg" : "nonveg"}" aria-hidden="true"></span>${isVeg ? "VEG" : "NON-VEG"}`;
      cmTitle.textContent = item.name;
      cmDesc.textContent = item.desc;

      const addonsBlock = cmAddonsList ? cmAddonsList.closest(".cm-addons-block") : null;
      if (item.customizable) {
        if (addonsBlock) addonsBlock.hidden = false;
        cmAddonsList.innerHTML = DATA.ADDONS.map(
          (a) => `
            <label class="addon-option">
              <span class="addon-left">
                <input type="checkbox" value="${a.id}" />
                <span>
                  <span class="addon-name">${a.label}</span>
                  <span class="addon-note">${a.note}</span>
                </span>
              </span>
              <span class="addon-price">+₹${a.price}</span>
            </label>
          `
        ).join("");
      } else {
        if (addonsBlock) addonsBlock.hidden = true;
        cmAddonsList.innerHTML = "";
      }

      updateCustomModalPrice();
      customBackdrop.classList.add("is-open");
      customBackdrop.setAttribute("aria-hidden", "false");
      setOverlayLock(true);
      if (customCloseBtn) customCloseBtn.focus();
    }

    function closeCustomModal() {
      if (!customBackdrop || !customBackdrop.classList.contains("is-open")) return;
      customBackdrop.classList.remove("is-open");
      customBackdrop.setAttribute("aria-hidden", "true");
      sharedState.customItemId = null;
      setOverlayLock(bagBackdrop && bagBackdrop.classList.contains("is-open"));
      if (lastFocusedBeforeOverlay && lastFocusedBeforeOverlay.focus) {
        lastFocusedBeforeOverlay.focus();
      }
    }

    function openBagDrawer() {
      if (!bagBackdrop) return;
      lastFocusedBeforeOverlay = document.activeElement;
      renderBagUI();
      bagBackdrop.classList.add("is-open");
      bagBackdrop.setAttribute("aria-hidden", "false");
      setOverlayLock(true);
      if (closeBagBtn) closeBagBtn.focus();
    }

    function closeBagDrawer() {
      if (!bagBackdrop || !bagBackdrop.classList.contains("is-open")) return;
      bagBackdrop.classList.remove("is-open");
      bagBackdrop.setAttribute("aria-hidden", "true");
      setOverlayLock(customBackdrop && customBackdrop.classList.contains("is-open"));
      if (lastFocusedBeforeOverlay && lastFocusedBeforeOverlay.focus) {
        lastFocusedBeforeOverlay.focus();
      }
    }

    // Sticky header shadow
    const syncHeaderShadow = () => {
      if (header) header.classList.toggle("is-scrolled", window.scrollY > 12);
    };
    syncHeaderShadow();
    window.addEventListener("scroll", syncHeaderShadow, { passive: true });

    // Mobile Nav Drawer
    if (navToggle && mobileDrawer) {
      navToggle.addEventListener("click", () => {
        setDrawerOpen(!mobileDrawer.classList.contains("is-open"));
      });

      document.addEventListener("click", (e) => {
        if (
          mobileDrawer.classList.contains("is-open") &&
          !mobileDrawer.contains(e.target) &&
          !navToggle.contains(e.target)
        ) {
          setDrawerOpen(false);
        }
      });

      const desktopMedia = window.matchMedia("(min-width: 961px)");
      if (desktopMedia.addEventListener) {
        desktopMedia.addEventListener("change", (ev) => {
          if (ev.matches && mobileDrawer.classList.contains("is-open")) {
            setDrawerOpen(false);
          }
        });
      }
    }

    // Escape closes active overlays
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (customBackdrop && customBackdrop.classList.contains("is-open")) {
        closeCustomModal();
      } else if (bagBackdrop && bagBackdrop.classList.contains("is-open")) {
        closeBagDrawer();
      } else if (mobileDrawer && mobileDrawer.classList.contains("is-open")) {
        setDrawerOpen(false);
        if (navToggle) navToggle.focus();
      }
    });

    // Customize modal events
    if (cmAddonsList) cmAddonsList.addEventListener("change", updateCustomModalPrice);
    if (cmSubmitBtn) {
      cmSubmitBtn.addEventListener("click", () => {
        if (!sharedState.customItemId) return;
        const checked = Array.from(cmAddonsList.querySelectorAll("input:checked")).map((i) => i.value);
        addToBag(sharedState.customItemId, checked);
        closeCustomModal();
      });
    }
    if (customCloseBtn) customCloseBtn.addEventListener("click", closeCustomModal);
    if (customBackdrop) {
      customBackdrop.addEventListener("click", (e) => {
        if (e.target === customBackdrop) closeCustomModal();
      });
    }

    // Bag drawer events
    if (openBagBtn) openBagBtn.addEventListener("click", openBagDrawer);
    if (mbbOpenBtn) mbbOpenBtn.addEventListener("click", openBagDrawer);
    if (closeBagBtn) closeBagBtn.addEventListener("click", closeBagDrawer);
    if (bagBackdrop) {
      bagBackdrop.addEventListener("click", (e) => {
        if (e.target === bagBackdrop) closeBagDrawer();
      });
    }

    if (bdBody) {
      bdBody.addEventListener("click", (e) => {
        const inc = e.target.closest("[data-bag-inc]");
        if (inc) {
          adjustBagEntry(inc.dataset.bagInc, 1);
          return;
        }
        const dec = e.target.closest("[data-bag-dec]");
        if (dec) {
          adjustBagEntry(dec.dataset.bagDec, -1);
          return;
        }
        const upsell = e.target.closest("[data-upsell-add]");
        if (upsell) {
          addToBag(upsell.dataset.upsellAdd, []);
        }
      });
    }

    // Promo code form
    if (promoForm && promoInput) {
      promoForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const code = promoInput.value.trim().toUpperCase();
        if (!code) {
          showToast("Enter a promo code (try TADKA10)");
          return;
        }
        const promo = DATA.PROMOS[code];
        if (!promo) {
          showToast("Invalid code — try TADKA10 or BUNBAAZ");
          return;
        }
        const stats = getBagStats();
        if (promo.minSubtotal && stats.subtotal < promo.minSubtotal) {
          showToast(`Add ₹${promo.minSubtotal - stats.subtotal} more to use ${code}`);
          return;
        }
        sharedState.promoCode = code;
        promoInput.value = "";
        renderBagUI();
        showToast(promo.label);
      });
    }

    if (promoRemoveBtn) {
      promoRemoveBtn.addEventListener("click", () => {
        sharedState.promoCode = null;
        renderBagUI();
        showToast("Promo code removed");
      });
    }

    // Demo checkout
    if (placeOrderBtn) {
      placeOrderBtn.addEventListener("click", () => {
        const stats = getBagStats();
        if (!stats.count) return;
        const grandTotal = stats.total + (stats.freeDelivery ? 0 : 25);
        const orderNum = `BNZ-${Math.floor(100 + Math.random() * 899)}`;
        sharedState.confirmedOrder = { id: orderNum, count: stats.count, total: grandTotal };
        sharedState.bag = [];
        sharedState.promoCode = null;
        saveBag();
        onBagChange();
        renderBagUI();
        showToast(`Order #${orderNum} locked! Tawa is hot.`);
      });
    }

    // Sync cross-tab localStorage updates cleanly
    window.addEventListener("storage", (e) => {
      if (e.key === BAG_STORAGE_KEY) {
        sharedState.bag = loadBag();
        onBagChange();
        renderBagUI();
      }
    });

    renderBagUI();

    return {
      isSnapshot,
      prefersReducedMotion,
      getItemById,
      getItemTotalQty,
      addToBag,
      adjustItemFromCard,
      openCustomModal,
      openBagDrawer,
      renderBagUI,
      showToast,
      setDrawerOpen,
      setOverlayLock,
      setLenis(instance) {
        lenisInstance = instance;
      },
    };
  };

  /* Accessible Pill Popover Dropdown shared by menu.html & reviews.html */
  window.createBunbaazDropdown = function createBunbaazDropdown(rootEl, options = {}) {
    if (!rootEl) return null;
    const trigger = rootEl.querySelector(".bb-dd-trigger");
    const labelEl = rootEl.querySelector(".bb-dd-label");
    const menu = rootEl.querySelector(".bb-dd-menu");
    const opts = Array.from(rootEl.querySelectorAll("[data-dd-opt]"));
    const onChange = typeof options.onChange === "function" ? options.onChange : () => {};

    if (!trigger || !menu) return null;

    function setOpen(open) {
      rootEl.classList.toggle("is-open", open);
      trigger.setAttribute("aria-expanded", String(open));
      menu.hidden = !open;
    }

    function setValue(val, notify = false) {
      let nextLabel = "";
      opts.forEach((opt) => {
        const match = opt.dataset.ddOpt === val;
        opt.classList.toggle("is-selected", match);
        opt.setAttribute("aria-selected", String(match));
        if (match) nextLabel = opt.textContent.trim();
      });
      if (labelEl && nextLabel) labelEl.textContent = nextLabel;
      if (notify) onChange(val);
    }

    trigger.addEventListener("click", (e) => {
      e.stopPropagation();
      setOpen(menu.hidden);
    });

    menu.addEventListener("click", (e) => {
      const opt = e.target.closest("[data-dd-opt]");
      if (!opt) return;
      const val = opt.dataset.ddOpt;
      setValue(val, true);
      setOpen(false);
    });

    document.addEventListener("click", (e) => {
      if (!rootEl.contains(e.target)) setOpen(false);
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !menu.hidden) {
        setOpen(false);
        trigger.focus();
      }
    });

    return { setOpen, setValue };
  };
})();
