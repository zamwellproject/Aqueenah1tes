/* Aqueenah Exclusive — editorial motion system
 * GSAP + ScrollTrigger choreograph the page; Lenis refines wheel scrolling;
 * Motion adds restrained pointer feedback. Native behavior remains the fallback.
 */
(() => {
  "use strict";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const gsap = window.gsap;
  const Lenis = window.Lenis;
  const hasTrigger = !!(gsap && window.ScrollTrigger);
  // Mark the current destination without overriding section-aware home links.
  const currentPath = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".primary-nav a[href]").forEach(link => {
    const href = link.getAttribute("href") || "";
    if (!href.startsWith("#") && href.split("?")[0] === currentPath) {
      link.setAttribute("aria-current", "page");
    }
  });


  if (!reduce && Lenis) {
    try {
      const lenis = new Lenis({
        duration: 1.18,
        easing: t => 1 - Math.pow(1 - t, 4),
        smoothWheel: true,
        syncTouch: false,
        wheelMultiplier: 0.88,
        touchMultiplier: 1,
        anchors: true
      });
      window.aqueenahLenis = lenis;
      document.documentElement.classList.add("lenis", "lenis-smooth");
      if (gsap) {
        if (hasTrigger) {
          gsap.registerPlugin(window.ScrollTrigger);
          lenis.on("scroll", window.ScrollTrigger.update);
        }
        gsap.ticker.add(time => lenis.raf(time * 1000));
        gsap.ticker.lagSmoothing(0);
      } else {
        const raf = time => { lenis.raf(time); requestAnimationFrame(raf); };
        requestAnimationFrame(raf);
      }
    } catch (error) {
      console.warn("Lenis enhancement unavailable; native scrolling remains active.", error);
    }
  }

  if (reduce || !gsap) return;
  try {
    if (hasTrigger) gsap.registerPlugin(window.ScrollTrigger);

    // A quiet page entrance: content arrives in a deliberate editorial rhythm.
    const introTargets = document.querySelectorAll(".catalog-masthead-grid > *, .catalog-editorial-image, .catalog-editorial-copy > *, .catalog-note > *");
    introTargets.forEach((element, index) => {
      if (element.dataset.motionReady) return;
      element.dataset.motionReady = "true";
      gsap.fromTo(element,
        { autoAlpha: 0, y: 22 },
        { autoAlpha: 1, y: 0, duration: 0.95, delay: Math.min(index * 0.075, 0.3), ease: "power3.out",
          ...(hasTrigger ? { scrollTrigger: { trigger: element, start: "top 91%", once: true } } : {}) }
      );
    });

    const hero = document.querySelector(".hero");
    if (hero) {
      const content = hero.querySelector(".hero-inner");
      const meta = hero.querySelector(".hero-meta");
      const media = hero.querySelector(".hero-media");
      if (content && !content.dataset.motionReady) {
        content.dataset.motionReady = "true";
        gsap.fromTo(content.children, { y: 30, autoAlpha: 0 }, {
          y: 0, autoAlpha: 1, duration: 1.15, stagger: 0.13, ease: "power3.out", delay: 0.18
        });
      }
      if (meta) gsap.fromTo(meta, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.9, delay: 0.65, ease: "power2.out" });
      if (media && hasTrigger) {
        gsap.to(media, { scale: 1.13, yPercent: 8, ease: "none",
          scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.9 } });
      }
    }

    // Layered image movement stays subtle to preserve the editorial composition.
    if (hasTrigger) {
      document.querySelectorAll(".category-tile img, .catalog-editorial-image img").forEach(image => {
        if (image.dataset.parallaxReady) return;
        image.dataset.parallaxReady = "true";
        gsap.fromTo(image, { yPercent: -3, scale: 1.055 }, {
          yPercent: 3, scale: 1.09, ease: "none",
          scrollTrigger: { trigger: image.parentElement, start: "top bottom", end: "bottom top", scrub: 0.75 }
        });
      });
      const storyImage = document.querySelector(".story-image");
      if (storyImage) {
        gsap.fromTo(storyImage, { backgroundPosition: "center 34%" }, {
          backgroundPosition: "center 66%", ease: "none",
          scrollTrigger: { trigger: storyImage, start: "top bottom", end: "bottom top", scrub: 0.8 }
        });
      }
    }

    const revealGroups = [
      [".intro > *", 0.09, 22],
      [".section-heading > *", 0.08, 20],
      [".category-edit-heading > *", 0.08, 20],
      [".category-tile", 0.11, 28],
      [".story-content > *", 0.08, 20],
      [".value-card", 0.1, 22],
      [".payment-intro > *, .payment-grid article", 0.07, 20],
      [".newsletter > *", 0.08, 18],
      [".shelf-card", 0.08, 20]
    ];
    revealGroups.forEach(([selector, stagger, y]) => {
      document.querySelectorAll(selector).forEach((element, index) => {
        if (element.dataset.motionReady) return;
        element.dataset.motionReady = "true";
        gsap.fromTo(element, { autoAlpha: 0, y }, {
          autoAlpha: 1, y: 0, duration: 0.88, delay: Math.min(index * stagger, 0.32), ease: "power3.out",
          ...(hasTrigger ? { scrollTrigger: { trigger: element, start: "top 90%", once: true } } : {})
        });
      });
    });

    const productRoot = document.querySelector("#product-grid");
    if (productRoot && hasTrigger) {
      const animateCards = () => {
        productRoot.querySelectorAll(".product-card:not([data-motion-ready])").forEach((card, index) => {
          card.dataset.motionReady = "true";
          gsap.fromTo(card, { autoAlpha: 0, y: 20 }, {
            autoAlpha: 1, y: 0, duration: 0.68, delay: Math.min(index * 0.045, 0.24), ease: "power2.out"
          });
        });
      };
      animateCards();
      new MutationObserver(animateCards).observe(productRoot, { childList: true });
    }

    if (hasTrigger) window.ScrollTrigger.refresh();
    window.addEventListener("load", () => window.ScrollTrigger?.refresh(), { once: true });
  } catch (error) {
    console.warn("GSAP enhancement unavailable; native transitions remain active.", error);
  }

  import("https://cdn.jsdelivr.net/npm/motion@12.23.24/+esm").then(({ animate }) => {
    if (reduce || !finePointer || !animate) return;
    document.querySelectorAll(".button,.header-action,.hero-arrow,.category-tile,.shelf-card-image,.product-preview,.product-view,.product-save,.product-compare,.filter-button,.saved-filter,.catalog-pagination button,.compare-bar button,.product-detail-add,.product-save-detail").forEach(element => {
      let active = false;
      element.addEventListener("pointerenter", () => {
        if (active || element.matches(":disabled") || element.getAttribute("aria-pressed")==="true") return;
        active = true;
        animate(element, { y: -1.5 }, { duration: 0.22, easing: [0.22, 1, 0.36, 1] });
      });
      element.addEventListener("pointerleave", () => {
        active = false;
        animate(element, { y: 0 }, { duration: 0.3, easing: [0.22, 1, 0.36, 1] });
      });
    });
  }).catch(error => console.warn("Motion micro-interactions unavailable; CSS remains active.", error));
})();
