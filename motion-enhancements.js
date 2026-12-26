/* Aqueenah Exclusive — progressive motion enhancement
 * GSAP: editorial timelines + scroll choreography
 * Lenis: consistent smooth scrolling
 * Motion: small interaction feedback
 * All motion is optional and respects reduced-motion preferences.
 */
(() => {
  "use strict";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const gsap = window.gsap;
  const Lenis = window.Lenis;
  let lenis = null;

  if (!reduce && Lenis) {
    try {
      lenis = new Lenis({
        duration: 1.05,
        easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        syncTouch: false,
        wheelMultiplier: 0.9,
        touchMultiplier: 1,
        anchors: true
      });
      document.documentElement.classList.add("lenis", "lenis-smooth");
      if (gsap) {
        if (window.ScrollTrigger) {
          gsap.registerPlugin(window.ScrollTrigger);
          lenis.on("scroll", window.ScrollTrigger.update);
        }
        gsap.ticker.add(time => lenis.raf(time * 1000));
        gsap.ticker.lagSmoothing(0);
      } else {
        const raf = time => { lenis.raf(time); requestAnimationFrame(raf); };
        requestAnimationFrame(raf);
      }
      window.aqueenahLenis = lenis;
    } catch (error) {
      console.warn("Lenis enhancement unavailable; native scrolling remains active.", error);
    }
  }

  if (reduce || !gsap) return;
  try {
    if (window.ScrollTrigger) gsap.registerPlugin(window.ScrollTrigger);
    const reveal = (selector, vars = {}) => {
      document.querySelectorAll(selector).forEach((element, index) => {
        if (element.dataset.motionReady === "true") return;
        element.dataset.motionReady = "true";
        element.classList.add("motion-reveal");
        gsap.fromTo(element,
          { autoAlpha: 0, y: vars.y ?? 28, scale: vars.scale ?? 1 },
          {
            autoAlpha: 1, y: 0, scale: 1, duration: vars.duration ?? 0.9,
            delay: Math.min(index * (vars.stagger ?? 0.07), 0.28),
            ease: "power3.out",
            ...(window.ScrollTrigger ? { scrollTrigger: { trigger: element, start: "top 88%", once: true } } : {})
          }
        );
      });
    };

    const hero = document.querySelector(".hero");
    if (hero) {
      const content = hero.querySelector(".hero-inner");
      const meta = hero.querySelector(".hero-meta");
      const media = hero.querySelector(".hero-media");
      if (content) {
        gsap.fromTo(content.children,
          { y: 34, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 1.05, stagger: 0.12, ease: "power3.out", delay: 0.18 }
        );
      }
      if (meta) gsap.fromTo(meta, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.8, delay: 0.7, ease: "power2.out" });
      if (media && window.ScrollTrigger) {
        gsap.to(media, { scale: 1.16, yPercent: 10, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.8 } });
      }
    }

    // Editorial image parallax: restrained depth, only while each image is in view.
    if (window.ScrollTrigger) {
      document.querySelectorAll(".category-tile img, .story-image img").forEach(image => {
        if (image.dataset.parallaxReady === "true") return;
        image.dataset.parallaxReady = "true";
        gsap.fromTo(image,
          { yPercent: -5, scale: 1.08 },
          {
            yPercent: 5, scale: 1.12, ease: "none",
            scrollTrigger: {
              trigger: image.closest(".category-tile, .story-image") || image,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.65
            }
          }
        );
      });
    }

    reveal("[data-reveal]", { stagger: 0.08, y: 24, duration: 0.85 });
    reveal(".intro > *", { stagger: 0.09, y: 22 });
    reveal(".category-edit-heading > *", { stagger: 0.08, y: 22 });
    reveal(".category-tile", { stagger: 0.1, y: 30, duration: 1 });
    reveal(".section-heading > *", { stagger: 0.08, y: 20 });
    reveal(".story-image", { y: 0, duration: 1.1 });
    reveal(".story-content > *", { stagger: 0.08, y: 24 });
    reveal(".value-card", { stagger: 0.1, y: 24 });
    reveal(".payment-intro > *, .payment-grid article", { stagger: 0.07, y: 22 });
    reveal(".newsletter > *", { stagger: 0.08, y: 20 });

    const productRoot = document.querySelector("#product-grid");
    if (productRoot) {
      const animateCards = () => reveal("#product-grid .product-card", { stagger: 0.07, y: 22, scale: 0.985, duration: 0.72 });
      animateCards();
      const observer = new MutationObserver(animateCards);
      observer.observe(productRoot, { childList: true });
    }

    const header = document.querySelector(".site-header");
    if (header && window.ScrollTrigger) {
      window.ScrollTrigger.create({
        start: 24,
        onUpdate: self => header.classList.toggle("scrolled", self.scroll() > 24)
      });
    }
    window.addEventListener("load", () => window.ScrollTrigger?.refresh(), { once: true });
  } catch (error) {
    console.warn("GSAP enhancement unavailable; CSS and native interactions remain active.", error);
  }

  import("https://cdn.jsdelivr.net/npm/motion@12.23.24/+esm").then(({ animate }) => {
    if (reduce || !animate) return;
    const pressables = document.querySelectorAll(".button,.header-action,.hero-arrow,.category-tile,.product-quick,.product-view,.product-save");
    pressables.forEach(element => {
      element.addEventListener("pointerenter", () => {
        if (element.matches(":disabled")) return;
        animate(element, { y: -2 }, { duration: 0.22, easing: "ease-out" });
      });
      element.addEventListener("pointerleave", () => {
        animate(element, { y: 0 }, { duration: 0.28, easing: "ease-out" });
      });
    });
  }).catch(error => console.warn("Motion micro-interactions unavailable; CSS hover states remain active.", error));
})();
