"use client";

import { useEffect, useRef, type MouseEvent } from "react";
import { motion, useReducedMotion, useScroll } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import styles from "./motion-lab.module.css";

export function MotionLab() {
  const root = useRef<HTMLElement>(null);
  const engine = useRef<Lenis | null>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();

  useEffect(() => {
    const scope = root.current;
    if (!scope) return;
    gsap.registerPlugin(ScrollTrigger);
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let dispose = () => {};

    const setup = () => {
      dispose();
      dispose = () => {};
      scope.dataset.engine = "initializing";
      if (preference.matches) {
        scope.dataset.engine = "reduced";
        return;
      }

      const lenis = new Lenis({ autoRaf: false, smoothWheel: true, syncTouch: false, duration: 1.05 });
      engine.current = lenis;
      const tick = (seconds: number) => lenis.raf(seconds * 1000);
      const update = () => ScrollTrigger.update();
      lenis.on("scroll", update);
      gsap.ticker.add(tick);

      const context = gsap.context(() => {
        gsap.fromTo("[data-reveal]", { y: 48, opacity: 0.25 }, {
          y: 0, opacity: 1, ease: "none",
          scrollTrigger: { trigger: "[data-reveal-section]", start: "top 85%", end: "top 25%", scrub: true },
        });
        gsap.fromTo("[data-parallax]", { yPercent: -18 }, {
          yPercent: 18, ease: "none",
          scrollTrigger: { trigger: "[data-parallax-section]", start: "top bottom", end: "bottom top", scrub: true },
        });
        gsap.fromTo("[data-pin-track]", { scaleX: 0 }, {
          scaleX: 1, ease: "none",
          scrollTrigger: { trigger: "[data-pin]", start: "top top", end: () => "+=" + Math.round(window.innerHeight * 0.85), pin: true, scrub: true, invalidateOnRefresh: true },
        });
      }, scope);
      // Pin spacing changes the document's scroll limit.
      const resize = () => lenis.resize();
      ScrollTrigger.addEventListener("refresh", resize);
      ScrollTrigger.refresh();
      lenis.resize();
      scope.dataset.engine = "ready";

      dispose = () => {
        gsap.ticker.remove(tick);
        lenis.off("scroll", update);
        ScrollTrigger.removeEventListener("refresh", resize);
        context.revert();
        lenis.destroy();
        engine.current = null;
      };
    };

    setup();
    preference.addEventListener("change", setup);
    return () => {
      preference.removeEventListener("change", setup);
      dispose();
    };
  }, []);

  const jump = (event: MouseEvent<HTMLAnchorElement>) => {
    const target = root.current?.querySelector<HTMLElement>("#motion-finish");
    if (!target || !engine.current || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    engine.current.resize();
    engine.current.scrollTo(target, {
      duration: 1.1,
      onComplete: () => {
        window.history.replaceState(null, "", "#motion-finish");
        target.focus({ preventScroll: true });
      },
    });
  };

  return (
    <main ref={root} className={styles.lab} data-testid="motion-lab" data-engine="initializing">
      <motion.div aria-hidden="true" data-testid="motion-progress" className={styles.progress}
        style={{ scaleX: scrollYProgress, opacity: reduced ? 0 : 1 }} />
      <section className={styles.hero} data-testid="motion-hero">
        <p className={styles.eyebrow}>ENGINEERING LAB / 01</p>
        <h1>Scroll in motion.</h1>
        <p className={styles.lead}>A standalone test surface for smooth scrolling, reveal, parallax, pinning and accessible motion.</p>
        <motion.a href="#motion-finish" onClick={jump} className={styles.action} data-testid="smooth-jump"
          whileHover={reduced ? undefined : { scale: 1.035 }}
          whileTap={reduced ? undefined : { scale: 0.97 }}
          transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 32 }}>
          Smooth scroll to finish <span aria-hidden="true">↓</span>
        </motion.a>
      </section>
      <section className={styles.section} data-reveal-section data-testid="reveal-section">
        <div data-reveal data-testid="reveal" className={styles.panel}>
          <p className={styles.eyebrow}>01 / REVEAL</p>
          <h2>Enter with clarity.</h2>
          <p>Scroll-linked opacity and translation.</p>
        </div>
      </section>
      <section className={styles.section} data-parallax-section data-testid="parallax-section">
        <div className={styles.parallaxFrame}>
          <div data-parallax data-testid="parallax" className={styles.orb} aria-hidden="true" />
          <div className={styles.parallaxCopy}><p className={styles.eyebrow}>02 / PARALLAX</p><h2>Depth in motion.</h2></div>
        </div>
      </section>
      <section data-pin data-testid="pin" className={styles.pin}>
        <div className={styles.panel}>
          <p className={styles.eyebrow}>03 / PIN</p>
          <h2>Stay for a moment.</h2>
          <p>Scroll to fill the progress track before continuing.</p>
          <div className={styles.track} aria-hidden="true"><div data-pin-track data-testid="pin-track" className={styles.trackFill} /></div>
        </div>
      </section>
      <section id="motion-finish" tabIndex={-1} className={styles.finish} data-testid="finish">
        <p className={styles.eyebrow}>04 / FINISH</p><h2>Motion with purpose.</h2>
        <p>System reduced motion keeps the content available without scroll effects.</p>
      </section>
    </main>
  );
}
