// The page must fit the screen at every common width: nothing may stick out to the right,
// because that makes phones zoom the whole page out and desktops show a sideways scrollbar.
import { test, expect } from '@playwright/test';

// Phones, tablets in both orientations, laptops and desktops. Height matters too:
// the About Me circle is sized from the screen height (50vh).
const SIZES = [
  [320, 568], [375, 812], [414, 896], [600, 900], [768, 1024], [820, 1180],
  [1024, 768], [1280, 800], [1440, 900], [1920, 1080],
];

/** Returns the deepest elements whose right edge is past the viewport. */
async function overflowingElements(page) {
  return page.evaluate(() => {
    const limit = document.documentElement.clientWidth + 1;
    const sticksOut = (el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.right > limit; // zero-width nodes like <br> don't count
    };
    return [...document.querySelectorAll('body *')]
      .filter((el) => sticksOut(el) && ![...el.children].some(sticksOut))
      .map((el) => `${el.id ? '#' + el.id : el.tagName.toLowerCase()} (right edge ${Math.round(el.getBoundingClientRect().right)})`);
  });
}

for (const [width, height] of SIZES) {
  test(`no sideways overflow at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('./');
    await page.waitForLoadState('networkidle');

    const sizes = await page.evaluate(() => ({
      client: document.documentElement.clientWidth,
      scroll: document.documentElement.scrollWidth,
    }));
    const culprits = sizes.scroll > sizes.client ? await overflowingElements(page) : [];
    expect(sizes.scroll, `page is wider than the screen; sticking out: ${culprits.join(', ')}`).toBeLessThanOrEqual(sizes.client);
  });
}
