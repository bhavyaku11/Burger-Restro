/* ==========================================================================
   BUNBAAZ (बनबाज़) — Landing Page Motion & Interactions
   GSAP 3 + ScrollTrigger + Lenis Smooth Scroll
   ========================================================================== */

window.addEventListener("DOMContentLoaded", () => {
  const isSnapshot = new URLSearchParams(window.location.search).has("snapshot");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (isSnapshot) document.body.classList.add("is-snapshot");

  const thaila =
    typeof window.createBunbaazThaila === "function"
      ? window.createBunbaazThaila({ emptyMenuHref: "./menu.html" })
      : null;

  let lenis = null;
  let motionInitialized = false;

  function scrollToVeryTop() {
    if (window.location.hash) {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    if (lenis && !prefersReducedMotion) {
      lenis.scrollTo(0, { duration: 0.85, force: true });
    } else {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    }
  }

  // Home & Logo Links -> Always scroll cleanly to the very top (y = 0)
  document.querySelectorAll('a[href="#top"], .nav-brand').forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      if (thaila && typeof thaila.setDrawerOpen === "function") {
        thaila.setDrawerOpen(false);
      }
      scrollToVeryTop();
    });
  });

  // Order Karo Hero CTA Navigation
  const heroOrderBtn = document.getElementById("hero-order-btn");
  if (heroOrderBtn) {
    heroOrderBtn.addEventListener("click", () => {
      window.location.href = "./menu.html";
    });
  }

  // Interactive 12-Minute Craving Moment Switcher (Office Break / Midnight)
  const MOMENTS = {
    lunch: {
      photo: "./assets/story-lunch.jpg?v=3",
      alt: "Desi-modern BUNBAAZ Lunch Break visual — Paneer Tikka burger framed in a Mehraab arch overlooking sunlit Gurugram office towers",
      name: "ROHAN, 26",
      role: "Product Designer · Gurugram",
      steps: [
        { t: "01:15", h: "Bhookh hits mid-meeting." },
        { t: "01:16", h: "3 taps, order locked." },
        { t: "01:22", h: "Iron tawa hits full fire." },
        { t: "01:27", h: "First bite. Mood set." },
      ],
    },
    midnight: {
      photo: "./assets/story-midnight.jpg?v=5",
      alt: "Desi-modern BUNBAAZ Midnight visual — Crispy Zinger burger framed in a glowing Mehraab arch over Mumbai's night skyline",
      name: "AANYA, 23",
      role: "Architect · Mumbai",
      steps: [
        { t: "11:40", h: "Late-night craving strikes." },
        { t: "11:41", h: "3 taps, combo locked." },
        { t: "11:47", h: "Seared hot off the flames." },
        { t: "11:52", h: "Doorbell rings. Full sukoon." },
      ],
    },
  };

  const momentTabs = Array.from(document.querySelectorAll(".moment-tab"));
  const timelineSteps = Array.from(document.querySelectorAll("#timeline-list .timeline-step"));
  const journeyPanel = document.getElementById("journey-panel");
  const momentPhoto = document.getElementById("moment-photo");
  const personaName = document.getElementById("persona-name");
  const personaRole = document.getElementById("persona-role");
  let activeMomentKey = "lunch";

  function setActiveTimelineStep(idx) {
    timelineSteps.forEach((step, i) => {
      const isOn = i === idx;
      step.classList.toggle("is-active", isOn);
      const btn = step.querySelector(".step-card");
      if (btn) btn.setAttribute("aria-pressed", String(isOn));
    });
  }

  timelineSteps.forEach((step, idx) => {
    step.addEventListener("click", () => setActiveTimelineStep(idx));
  });

  function activateMoment(tab) {
    const key = tab.dataset.moment;
    const data = MOMENTS[key];
    if (!data || key === activeMomentKey) return;
    activeMomentKey = key;

    momentTabs.forEach((b) => {
      b.classList.remove("is-active");
      b.setAttribute("aria-selected", "false");
    });
    tab.classList.add("is-active");
    tab.setAttribute("aria-selected", "true");
    if (journeyPanel && tab.id) {
      journeyPanel.setAttribute("aria-labelledby", tab.id);
    }

    data.steps.forEach((s, i) => {
      const tEl = document.querySelector(`[data-slot="t${i}"]`);
      const hEl = document.querySelector(`[data-slot="h${i}"]`);
      if (tEl) tEl.textContent = s.t;
      if (hEl) hEl.textContent = s.h;
    });

    if (momentPhoto) {
      momentPhoto.src = data.photo;
      momentPhoto.alt = data.alt;
    }
    if (personaName) personaName.textContent = data.name;
    if (personaRole) personaRole.textContent = data.role;
    setActiveTimelineStep(timelineSteps.length - 1);

    if (window.gsap && !prefersReducedMotion && !isSnapshot) {
      gsap.fromTo(
        "#timeline-list .timeline-step",
        { x: -12, opacity: 0.4 },
        { x: 0, opacity: 1, duration: 0.38, stagger: 0.05, ease: "power2.out", clearProps: "transform,opacity" }
      );
      if (momentPhoto) {
        gsap.fromTo(
          momentPhoto,
          { scale: 1.07, opacity: 0.65 },
          { scale: 1, opacity: 1, duration: 0.5, ease: "power2.out", clearProps: "transform,opacity" }
        );
      }
    }
  }

  momentTabs.forEach((tab, idx) => {
    tab.addEventListener("click", () => activateMoment(tab));
    tab.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        const dir = e.key === "ArrowRight" ? 1 : -1;
        const nextTab = momentTabs[(idx + dir + momentTabs.length) % momentTabs.length];
        nextTab.focus();
        activateMoment(nextTab);
      }
    });
  });

  // Skip motion & smooth scroll when capturing static verification snapshots or when user prefers reduced motion
  if (isSnapshot || prefersReducedMotion) return;

  function initMotion() {
    if (motionInitialized) return;
    motionInitialized = true;

    // Warm-preload secondary moment photo so first tab switch is instant
    const preloadMidnight = new Image();
    preloadMidnight.src = MOMENTS.midnight.photo;

    const hasGSAP = typeof gsap !== "undefined";
    const hasScrollTrigger = typeof ScrollTrigger !== "undefined";
    const hasLenis = typeof Lenis !== "undefined";

    if (hasGSAP && hasScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
    }

    // 1. Lenis Smooth Scroll synced cleanly with GSAP ticker
    if (hasLenis) {
      lenis = new Lenis({
        lerp: 0.085,
        smoothWheel: true,
      });
      if (thaila && typeof thaila.setLenis === "function") {
        thaila.setLenis(lenis);
      }

      if (hasGSAP) {
        if (hasScrollTrigger) lenis.on("scroll", ScrollTrigger.update);
        gsap.ticker.add((time) => {
          lenis.raf(time * 1000);
        });
        gsap.ticker.lagSmoothing(0);
      } else {
        function raf(time) {
          lenis.raf(time);
          requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);
      }
    }

    // Ensure landing on #top starts cleanly at y = 0
    if (window.location.hash === "#top") {
      window.scrollTo(0, 0);
      if (lenis) lenis.scrollTo(0, { immediate: true });
    }

    if (!hasGSAP) return;

    // 2. Choreographed Hero Entrance (Crisp, Fast, Editorial)
    const heroTl = gsap.timeline({ defaults: { ease: "power4.out" } });

    heroTl
      .from(".word-left", { x: -42, opacity: 0, duration: 0.85, clearProps: "transform,opacity" }, 0.05)
      .from(".word-right", { x: 42, opacity: 0, duration: 0.85, clearProps: "transform,opacity" }, 0.05)
      .from("#hero-arch", { yPercent: 28, opacity: 0, duration: 0.85, clearProps: "transform,opacity" }, 0.12)
      .from(
        "#hero-burger",
        { y: 48, scale: 0.9, opacity: 0, duration: 0.95, ease: "back.out(1.45)", clearProps: "transform,opacity" },
        0.18
      )
      .from(
        "#hero-order-btn",
        { scale: 0.72, rotation: -16, opacity: 0, duration: 0.8, ease: "elastic.out(1, 0.6)", clearProps: "transform,opacity" },
        0.34
      )
      .from(
        ".hero-anim",
        { y: 16, opacity: 0, stagger: 0.08, duration: 0.65, clearProps: "transform,opacity" },
        0.32
      )
      // 3. Start Continuous Levitation strictly after entrance finishes cleanly at y = 0
      .add(() => {
        gsap.to("#hero-burger", {
          y: -11,
          duration: 2.8,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });

        gsap.to("#hero-burger-shadow", {
          scaleX: 0.91,
          opacity: 0.65,
          duration: 2.8,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      });

    // 4. Tactile Mouse Parallax — ONLY the Burger moves (#hero-burger-stage); text & ORDER KARO stay static!
    const heroStage = document.getElementById("hero-stage");
    const burgerStage = document.getElementById("hero-burger-stage");

    if (heroStage && burgerStage && window.matchMedia("(pointer: fine)").matches) {
      const quickBurgerX = gsap.quickTo(burgerStage, "x", { duration: 0.65, ease: "power3.out" });
      const quickBurgerY = gsap.quickTo(burgerStage, "y", { duration: 0.65, ease: "power3.out" });
      const quickBurgerRot = gsap.quickTo(burgerStage, "rotation", { duration: 0.75, ease: "power3.out" });

      heroStage.addEventListener("mousemove", (e) => {
        const rect = heroStage.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;

        quickBurgerX(nx * 24);
        quickBurgerY(ny * 14);
        quickBurgerRot(nx * 3.5);
      });

      heroStage.addEventListener("mouseleave", () => {
        quickBurgerX(0);
        quickBurgerY(0);
        quickBurgerRot(0);
      });
    }

    // 5. Infinite Smooth GSAP Marquee Ticker (gap-free even on 2560px+ displays)
    const marqueeTrack = document.getElementById("marquee-track");
    if (marqueeTrack) {
      const marqueeTween = gsap.to(marqueeTrack, {
        xPercent: -50,
        duration: 44,
        ease: "none",
        repeat: -1,
      });

      marqueeTrack.addEventListener("mouseenter", () => {
        gsap.to(marqueeTween, { timeScale: 0.35, duration: 0.4 });
      });
      marqueeTrack.addEventListener("mouseleave", () => {
        gsap.to(marqueeTween, { timeScale: 1, duration: 0.4 });
      });
    }

    // 6. ScrollTrigger Reveals & Decoupled Parallax Layers
    if (hasScrollTrigger) {
      gsap.from(".flame-headline .line-inner", {
        yPercent: 108,
        duration: 0.9,
        stagger: 0.12,
        ease: "power4.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: "#story",
          start: "top 80%",
          once: true,
        },
      });

      gsap.from(".manifesto-reveal", {
        y: 26,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "#story",
          start: "top 80%",
          once: true,
        },
      });

      // Subtle atmospheric vertical parallax on flame-smash grill photo
      const flameBg = document.getElementById("flame-bg-img");
      if (flameBg) {
        gsap.fromTo(
          flameBg,
          { yPercent: -5 },
          {
            yPercent: 5,
            ease: "none",
            scrollTrigger: {
              trigger: "#story",
              start: "top bottom",
              end: "bottom top",
              scrub: 0.8,
            },
          }
        );
      }

      // Section 3: 12-Minute Craving Journey Reveals
      gsap.from(".journey-reveal", {
        y: 30,
        opacity: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "#journey",
          start: "top 80%",
          once: true,
        },
      });

      // Subtle hero burger scroll parallax on dedicated wrapper (zero conflict with mouse parallax!)
      const burgerParallax = document.getElementById("hero-burger-parallax");
      if (burgerParallax) {
        gsap.to(burgerParallax, {
          y: -26,
          ease: "none",
          scrollTrigger: {
            trigger: "#hero-stage",
            start: "top top",
            end: "bottom top",
            scrub: 0.6,
          },
        });
      }
    }
  }

  // Safe initialization: runs immediately if window load already fired before DOMContentLoaded callback
  if (document.readyState === "complete") {
    initMotion();
  } else {
    window.addEventListener("load", initMotion, { once: true });
  }
});
