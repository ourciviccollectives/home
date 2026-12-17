# Universal Collectives Floating Access v2.0

Destination: https://ourcollectives.github.io/home/ (verified publicly available).
Artwork: exact `NT.parent.src` SVG from `ourcollectives/home` repository `index.html`; embedded as a data URI in config.js. No recoloring or geometry edits. Its original one-time convergence animation is preserved.

Install on any Collectives site: copy config.js and collectives-access.js into your site assets, then add before `</body>`:

```html
<script src="config.js"></script>
<script src="collectives-access.js"></script>
<script>window.CollectivesAccess.mount(window.CollectivesAccessConfig);</script>
```

Use the same files across all pages. The default badge is 46px circular; desktop hover and keyboard focus reveal “Discover our Collectives”. Touch activates the link directly. The component uses a shadow root, no dependencies, reduced-motion support, safe-area offsets, duplicate prevention, and control avoidance. Add `data-collectives-avoid` to other fixed widgets. Supply `suspendSelector` for page-specific overlays. CSP must permit data: images and the styles/script used by the integration. The bundled Civic HTML embeds the component/config directly, so no extra files are needed to open it.

Validation: Chromium set_content on 1440x900, 768x1024, 390x844, 320x640. Passed collapsed dimensions, image load, hover/leave, focus expansion, href/label, duplicate prevention, dialog hide/show, and reduced-motion check. No page errors observed. Smallest mobile viewport lifts badge to avoid another control. Actual destination was independently verified via web; browser environment blocks direct navigation, so end-to-end live navigation was not tested. Safari/Firefox and visual timing of SVG convergence not independently tested. No live deployment performed.
