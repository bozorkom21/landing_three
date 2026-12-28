# Frontend standard — provisional foundation

The default starter page remains unchanged until the actual design reference is supplied. Tokens and components are reusable starting points, not a reconstruction or approved visual baseline.

## Workflow
1. Record reference URLs or files, viewport sizes, fonts, colors, assets and animation timings.
2. Implement responsive sections and semantic controls with keyboard and reduced-motion support.
3. Compare screenshots at matching viewports and browser settings against approved reference images.
4. Compare animation duration, easing, scroll behavior and recorded frame timing. Prefer transform and opacity; measure rather than claim 60 FPS.
5. Run lint, production build, typecheck and Chromium tests; retain reports in GitHub Actions.

## Commands
- npm ci
- npm run dev
- npm run lint
- npm run build
- npm run typecheck
- npx playwright install chromium
- npm run test:e2e

## Boundaries
Use Motion for component transitions and GSAP for complex timelines when required. Add Lenis only when reference scroll behavior calls for it. Do not globally override scroll or disable accessibility preferences. No visual-regression baseline exists until a reference is approved. Deployment target is not selected.

## Reference-independent QA
Playwright owns the production test server; the home smoke test checks HTTP success. CI runs on Ubuntu 24.04 with locked npm dependencies. Desktop screenshots cover 320, 375, 390, 768, 1024, 1440 and 1920 CSS pixels; mobile emulation is a separate project. Theme tokens and basic keyboard access are tested. Lab navigation and layout-shift sums are diagnostic only, not field Core Web Vitals or proof of 60 FPS. Screenshots are evidence of the current starter only and are not golden reference images.
