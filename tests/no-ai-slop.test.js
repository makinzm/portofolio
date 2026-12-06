import { describe, it, expect, beforeEach } from 'vitest';
import fs from 'fs';
import path from 'path';

describe('De-AI-ify visual fixes', () => {
    let html, js, css;
    beforeEach(() => {
        html = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf-8');
        js = fs.readFileSync(path.resolve(__dirname, '../main.js'), 'utf-8');
        css = fs.readFileSync(path.resolve(__dirname, '../style.css'), 'utf-8');
        document.documentElement.innerHTML = html;
    });

    it('uses SVG icons instead of emoji for interests and the theme toggle (markup and JS)', () => {
        const emojiPattern = /[\u{1F300}-\u{1FAFF}☀-➿]/u;
        expect(emojiPattern.test(html)).toBe(false);
        expect(emojiPattern.test(js)).toBe(false);
    });

    it('does not use glassmorphism (backdrop-filter blur) on the desktop or mobile nav', () => {
        const navBlock = css.match(/\.floating-nav\s*\{[^}]*\}/)[0];
        expect(navBlock).not.toMatch(/backdrop-filter/);
        // .nav-links has both a base (desktop) rule and a @media (mobile) rule;
        // check every block, not just the first match.
        const navLinksBlocks = [...css.matchAll(/\.nav-links\s*\{[^}]*\}/gs)];
        expect(navLinksBlocks.length).toBeGreaterThan(1);
        for (const block of navLinksBlocks) {
            expect(block[0]).not.toMatch(/backdrop-filter/);
        }
    });

    it('does not present the portfolio as a booting AI system', () => {
        expect(document.querySelector('.ai-badge')).toBeNull();
        expect(document.querySelector('.typing-container')).toBeNull();
        expect(html).not.toContain('System Ready');
    });

    it('does not use a decorative colored left-edge accent bar on the research citation, in markup or CSS', () => {
        expect(html).not.toMatch(/border-left:\s*3px solid var\(--color-cta\)/);
        const citationBlock = css.match(/\.citation\s*\{[^}]*\}/);
        expect(citationBlock).not.toBeNull();
        expect(citationBlock[0]).not.toMatch(/border-left/);
    });

    it('still shows the interests as readable text (icons are decorative, not a replacement for labels)', () => {
        const textContent = document.body.textContent;
        expect(textContent).toContain('Hiking');
        expect(textContent).toContain('Music');
        expect(textContent).toContain('Dance');
    });

    it('gives interests-list items a visible surface distinct from the page background', () => {
        const itemBlock = css.match(/\.interests-list li\s*\{[^}]*\}/)[0];
        expect(itemBlock).not.toMatch(/background:\s*var\(--color-background\)/);
    });
});
