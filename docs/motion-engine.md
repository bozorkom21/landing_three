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

## CI iteration 1
Run [52506169805](https://github.com/bozorkom21/landing_three/actions/runs/52506169805): lint, build, typecheck, reveal, parallax, pin and reduced-motion tests passed; two smooth-jump tests failed because the stop position was short by exactly the pin spacer height. Resynchronize Lenis dimensions after ScrollTrigger refresh and before anchor navigation. Frame timing now includes all rAF intervals between the first and last moving frame; direct desktop wheel, spring interaction and emulated mobile touch tests were added. See the next run for verification.
