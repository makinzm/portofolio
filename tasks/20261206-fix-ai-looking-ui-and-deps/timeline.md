# Timeline

## 2026-12-06

- User request: portfolio "obviously looks AI-created"; research what "AI UI" looks like via the `imozuru` skill, fix it, check/update vulnerable dependencies, open a PR.
- Located the repo: `~/workspace/portofolio` (GitHub `makinzm/portofolio`), clean on `main`.
- `/add-dir` needed for Read/Edit/Write tools on this path (outside the chezmoi primary working dir).
- Read `index.html`, `style.css`, `main.js`, `package.json`.
- Found `design-system/portfolio/MASTER.md`: an explicitly AI-generated design-system brief labeled "Style: AI-Native UI", "Category: AI/Chatbot Platform", keywords "Chatbot, conversational, voice, assistant, agentic". The actual site follows this brief closely (indigo `#4F46E5` + emerald `#22C55E`, Archivo/Space Grotesk, glassmorphism floating nav, pill badge "System Ready", terminal typewriter effect) despite being a personal portfolio, not an AI product. The brief's own "Anti-Patterns" section bans emoji icons ("Use SVG icons instead"), which `index.html` violates throughout (🌙⛰️🎵📊🏃⚽📝📚💃).
- Dependency audit (`npm audit`): 10 vulnerabilities (1 low/2 moderate/6 high/1 critical) — all in devDependencies (vite, vitest, esbuild, postcss, nanoid, picomatch, undici, source-map-js) except `i18next` (moderate, deepExtend prototype-pollution DoS, GHSA-6jcc-5g8w-32mx).
  - `npm audit fix` resolved everything except i18next (needs a major bump).
  - Checked i18next's official migration guide (not memory, per house rule) via a `web-fetch` subagent before upgrading: v26.0.0 breaking changes don't touch this project's API usage (`init`, `t`, `changeLanguage`); v27.0.0 requires Node.js 22+, which this repo doesn't have (`mise.toml` pins Node 20) and adds a language-code validator that isn't needed for the fix. Decision: bump to `26.7.2` (the advisory's fix version) rather than latest `27.2.11`, to stay within the current Node 20 toolchain and minimize blast radius.
  - `npm audit fix --force` → i18next `25.8.14` → `26.7.2`. `npm audit` now 0 vulnerabilities. `npm test` (11/11 passing) and `npm run build` both verified green after the bump.
- Created branch `fix/ai-looking-design-and-deps` (was on `main`).
- Launched `imozuru` skill research (`~/research/ai-generated-ui-tells/`) with two parallel search-role agents (English, Japanese) to source concrete, citable evidence on AI-generated UI visual tells, rather than relying on priors.

- Confirmed scope with user via AskUserQuestion: targeted de-AI-ify (keep indigo/green brand + Archivo/Space Grotesk fonts, remove the cited tells) rather than a full rebrand.
- TDD: wrote `tests/no-ai-slop.test.js` first (5 tests), confirmed RED (4/5 failing) before implementing.
- Implemented fixes in `index.html`, `main.js`, `style.css` per the research findings (see TODO.md for the itemized list). Removed dead i18n key `hero.badge`.
- Verification (test): `npm test` → 16/16 passing (3 test files: dom.test.js, ui-ux.test.js, no-ai-slop.test.js).
- Verification (build): `npm run build` → succeeds, no errors.
- Verification (lint/format): not applicable — this repo has no eslint/prettier config or lint script (confirmed earlier in the session). `npm test` + `npm run build` are the available automated checks and both pass.
- Visual check: no browser automation tool was available in this session (checked, none found). Did not claim a visual screenshot check; relying on DOM-structure tests + build success only. Flagging this limitation to the user.

## DA review round 1 (da-portfolio-fix agent)
Verdict: needs fixes. Findings and fixes:
- HIGH: `main.js` had a TDZ bug — `updateThemeButton(currentTheme)` called at line 183 before `const sunSVG`/`moonSVG` were declared (line 193-194), throwing `ReferenceError` and silently breaking everything after it on page load (smooth scroll, modals, mobile menu, theme toggle click handler). None of the 16 existing tests caught this because none of them actually import/execute `main.js`. Fixed by moving the two consts above the theme-toggle block. Added `tests/main-interactivity.test.js` (imports main.js in jsdom via `vi.resetModules()`, clicks the theme toggle) specifically to catch this class of bug.
- MEDIUM: `.interests-list li` background matched the page background (invisible items) — fixed to `--color-surface` + `--color-border`. The mobile `.nav-links` border-left was cancelled by a same-rule `border: none` (dead CSS, pre-existing even before this session) — removed the dead `border: none`. Three tests were too weak (emoji check didn't scan main.js, backdrop-filter check didn't cover mobile nav, citation check only checked inline style not the CSS rule) — strengthened all three in `tests/no-ai-slop.test.js`.
- LOW: removed remaining "AI-Native" comments/class (`ai-context-card`, unused) in style.css/index.html; replaced the Dance (sparkles, now itself a recognized "AI" glyph) and Futsal (plain circle) icons; added a one-line Lucide (ISC) credit comment; added `aria-hidden="true"` to the JS-generated theme SVGs.
- Verification after fixes: `npm test` -> 19/19 passing. `npm run build` -> succeeds.
- Sent back to da-portfolio-fix for round 2.

## DA review round 2 (da-portfolio-fix agent)
Verdict: approved (LGTM), with two test-only nits (site behavior itself was already correct):
- MEDIUM: `tests/no-ai-slop.test.js` mobile-nav blur check matched the first (.nav-links base/desktop) rule via `.match()`, not the @media mobile rule — DA mutation-tested by reintroducing the mobile blur and confirmed all tests still passed. Fixed with `matchAll()` over every `.nav-links` block.
- LOW: `tests/main-interactivity.test.js` theme-toggle test only checked that *an* svg existed after clicking, not that the icon actually swapped. Fixed to assert the svg's class goes from icon-moon to icon-sun (or vice versa).
- Re-verified myself: reintroduced the mobile blur as a mutation test — the fixed test now fails as expected, then restored style.css and confirmed 19/19 pass again.
- Final check: `npm test` -> 19/19 passing. `npm run build` -> succeeds.

## Post-merge-prep follow-up: local npm setup was broken
User followed the README's setup steps (`mise install` then `npm install`) and got `npm: command not found`. Diagnosed with `mise doctor`: mise was never activated in their shell at all (`activated: no`, `shims_on_path: no`) -- the npm shim existed on disk but nothing put it on PATH. Root cause was in their chezmoi-managed `~/.zshrc`, not in this repo, but the README's "pick one" phrasing for the activation step also made it easy to skip.
- Added `eval "$(mise activate zsh)"` to `~/.local/share/chezmoi/dot_zshrc`, applied, committed (`8041ca2`), pushed.
- Rewrote README's Setup section so shell activation reads as a precondition rather than an optional list item, and added a `mise doctor` check for the `command not found` symptom. Committed (`8ef761d`), pushed, CI green.
