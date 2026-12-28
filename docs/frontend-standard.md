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
