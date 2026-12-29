# MASTER SCROLL & MOTION ENGINE v1.0

Standalone route: /motion-lab. The default home page is unchanged. This is an engineering demonstration, not an approved landing-page design or a 1:1 Apple animation reproduction.

- GSAP ScrollTrigger: reversible scrubbed reveal, parallax, pin and pin-linked progress.
- Lenis: smooth wheel and programmatic scrolling; native touch scrolling is retained for mobile. Single GSAP ticker, explicit cleanup on unmount and preference change.
- Motion: scroll progress and spring hover/tap feedback.
- Reduced motion: Lenis and ScrollTrigger are not active; native navigation and visible static content remain.
- Playwright desktop Chromium and Pixel 7 emulation: scroll behavior, pin/unpin, visual transforms, progress, reduced-motion preference changes, and rAF timing during actual smooth navigation.
- Timing report includes moving frame count, mean and p95 frame interval, estimated FPS, and intervals above 33.4 ms. These are synthetic headless CI measurements, not guarantees of physical display refresh or field performance. No hard 60 FPS gate on shared runners.

Run locally: npm ci; npm run build; npx playwright install chromium; npm run test:e2e -- tests/motion-lab.spec.ts.

CI reports and screenshots are stored in browser-results artifacts. Exact visual parity requires a reference and testing on real target devices.
