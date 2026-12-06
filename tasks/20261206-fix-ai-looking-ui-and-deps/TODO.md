# TODO

## Dependency vulnerabilities
- [x] `npm audit` baseline: 10 vulnerabilities (1 low, 2 moderate, 6 high, 1 critical), all in devDependencies except i18next.
- [x] `npm audit fix` (non-breaking): fixed vitest/@vitest/mocker, esbuild, nanoid, picomatch, postcss, source-map-js, undici, vite.
- [x] Checked i18next v26/v27 migration guide for breaking changes before upgrading (per CLAUDE.md: verify via official docs, not memory).
- [x] `npm audit fix --force` for i18next (25.8.14 -> 26.7.2): confirmed v26 breaking changes (removed `initImmediate`/`showSupportNotice`/legacy `interpolation.format`) don't touch this project's usage (`init`, `t`, `changeLanguage`). Did not go to v27 since v27 requires Node.js 22+ and this project pins Node 20 in `mise.toml`.
- [x] `npm audit` now reports 0 vulnerabilities.
- [x] `npm test` and `npm run build` pass after the bump.

## "Looks AI-generated" fix
- [x] Researched what makes a UI look "obviously AI-generated" via the `imozuru` skill (sources + verified citations in `~/research/ai-generated-ui-tells/`, `report.html`).
- [x] Found the root cause in-repo: `design-system/portfolio/MASTER.md` is explicitly generated as "Style: AI-Native UI" for "Chatbot, conversational, voice, assistant, agentic" products — not a personal portfolio — and the site even violates its own anti-pattern list (bans emoji icons, but `index.html` used emoji icons everywhere).
- [x] Asked the user to confirm scope: targeted de-AI-ify (keep indigo/green brand + fonts, remove the specifically-cited tells) vs. full rebrand. User picked targeted.
- [x] Wrote failing tests first (`tests/no-ai-slop.test.js`) for: no emoji in markup, no backdrop-filter glassmorphism on the floating nav, no "System Ready"/typing-boot-sequence AI-product framing, no decorative left-edge accent bar.
- [x] Applied fixes grounded in the research:
  - Emoji icons (🌙⛰️🎵📊🏃⚽📝📚💃) → inline SVG icons (`index.html`, `main.js` theme toggle).
  - Removed glassmorphism: `.floating-nav` and the mobile `.nav-links` panel no longer use `backdrop-filter: blur()` + translucent surface; `--color-surface` is now fully opaque with a `--color-border` outline instead.
  - Removed the "System Ready" badge and the terminal typewriter boot-up intro (`.ai-badge`, `.typing-container`, `typeWriter()` in `main.js`) — chatbot-product chrome that didn't belong on a personal bio page.
  - Removed the decorative `border-left: 3px solid var(--color-cta)` accent bar on the research-citation paragraph (named directly by the designer source as a top AI tell) — replaced with a plain `.citation` class.
  - Softened the uniform "rounded-xl + shadow-md everywhere" card recipe (`.card`: border added, shadow reduced from `--shadow-md`/`--shadow-lg` to `--shadow-sm`/`--shadow-md`) and removed the `.card` treatment from `.interests-container` so it reads as secondary content next to the primary About/Philosophy card — intentional hierarchy instead of uniform sameness.
- [x] Re-ran tests: 16/16 passing (11 original + 5 new). Build (`npm run build`) succeeds.
- [x] Could not visually screenshot the build — no browser automation tool was available in this session. Said so explicitly rather than claiming a visual check that didn't happen.

## Review
- [x] DA review round 1: found 1 high (TDZ crash in main.js) + 3 medium + 3 low issues. All fixed.
- [x] DA review round 2: approved (LGTM) with 2 test-only nits. Both fixed and mutation-verified.

## Shipping
- [x] Commit changes (2 commits: deps fix, design fix).
- [x] Push branch, open PR against `makinzm/portofolio` main: https://github.com/makinzm/portofolio/pull/7
- [x] Watch CI to green: `Test` workflow passed on run 47602060436.
