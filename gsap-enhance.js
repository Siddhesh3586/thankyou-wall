/* ThankYou Wall GSAP layer — pin-and-settle personality: hero notes drop in
   with a tape slap, board notes settle with a soft back-out stagger as the
   corkboard scrolls into view. No-op if CDN fails / reduced motion.
   Never hides content via CSS; transform/opacity only, immediateRender off
   on scroll triggers so notes are never stuck invisible. */
(function () {
  "use strict";
  if (!window.gsap) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var gsap = window.gsap;
  if (window.ScrollTrigger) gsap.registerPlugin(window.ScrollTrigger);

  gsap.from(".hero-copy > *", { y: 26, opacity: 0, duration: .6, stagger: .09, ease: "back.out(1.5)" });
  gsap.from(".mn-a", { y: -80, rotation: -14, opacity: 0, duration: .8, ease: "back.out(1.6)", delay: .25 });
  gsap.from(".mn-b", { y: -70, rotation: 12, opacity: 0, duration: .8, ease: "back.out(1.6)", delay: .45 });
  gsap.from(".mn-c", { y: -60, rotation: -9, opacity: 0, duration: .8, ease: "back.out(1.6)", delay: .65 });
  gsap.from(".hero-notes .tape", { scaleX: 0, opacity: 0, duration: .35, stagger: .2, ease: "power3.out", delay: .95 });

  if (window.ScrollTrigger) {
    gsap.from(".corkboard .note", {
      y: 34, opacity: 0, immediateRender: false, duration: .55,
      stagger: { each: .045, from: "start" }, ease: "back.out(1.7)",
      scrollTrigger: { trigger: ".corkboard", start: "top 88%" }
    });
    gsap.from(".pin-form, .preview-note", {
      y: 36, immediateRender: false, duration: .65, stagger: .15, ease: "back.out(1.4)",
      scrollTrigger: { trigger: ".pin-section", start: "top 85%" }
    });
    gsap.from(".how-grid article", {
      y: 24, immediateRender: false, duration: .5, stagger: .1, ease: "power2.out",
      scrollTrigger: { trigger: ".how", start: "top 88%" }
    });
  }
})();
