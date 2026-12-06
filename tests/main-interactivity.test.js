import { describe, it, expect, beforeEach, vi } from 'vitest';
import fs from 'fs';
import path from 'path';

// This suite actually executes main.js in jsdom (unlike the DOM-only tests),
// so it catches runtime errors like a ReferenceError from using a `const`
// before its declaration, which a pure markup assertion would miss.
describe('main.js loads and wires up interactivity without throwing', () => {
    beforeEach(() => {
        const html = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf-8');
        document.documentElement.innerHTML = html;
        localStorage.clear();
        vi.resetModules();
    });

    it('runs main.js top-level code without throwing, and renders an SVG in the theme toggle', async () => {
        await import('../main.js');

        const themeToggleBtn = document.getElementById('theme-toggle');
        expect(themeToggleBtn).not.toBeNull();
        expect(themeToggleBtn.querySelector('svg')).not.toBeNull();
    });

    it('toggles data-theme and swaps the icon when the theme button is clicked', async () => {
        await import('../main.js');

        const themeToggleBtn = document.getElementById('theme-toggle');
        const before = document.documentElement.getAttribute('data-theme');
        const iconBefore = themeToggleBtn.querySelector('svg').getAttribute('class');

        themeToggleBtn.click();

        const after = document.documentElement.getAttribute('data-theme');
        const iconAfter = themeToggleBtn.querySelector('svg').getAttribute('class');
        expect(after).not.toBe(before);
        expect(iconAfter).not.toBe(iconBefore);
        expect([iconBefore, iconAfter].sort()).toEqual(['icon-moon', 'icon-sun']);
    });
});
