// The About Me section: the text block is centered on the screen, the big "About Me"
// label stays on screen, and the label never overlaps the text.
import { test, expect } from '@playwright/test';

const SIZES = [
  [375, 812], [414, 896], [768, 1024], [820, 1180],
  [1024, 768], [1280, 800], [1440, 900], [1920, 1080],
];

/** Boxes in page coordinates. The label is measured by its letters, not its element box. */
async function aboutBoxes(page) {
  return page.evaluate(() => {
    const toPage = (r) => ({ left: r.left, right: r.right, top: r.top + scrollY, bottom: r.bottom + scrollY });
    const range = document.createRange();
    range.selectNodeContents(document.querySelector('#about_me'));
    return {
      screen: document.documentElement.clientWidth,
      label: toPage(range.getBoundingClientRect()),
      text: toPage(document.querySelector('#me_text').getBoundingClientRect()),
    };
  });
}

for (const [width, height] of SIZES) {
  test(`About Me is centered and clear of its label at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('./');
    await page.waitForLoadState('networkidle');
    const { screen, label, text } = await aboutBoxes(page);

    const textCenter = (text.left + text.right) / 2;
    expect(Math.abs(textCenter - screen / 2), `text center ${Math.round(textCenter)} vs screen center ${screen / 2}`)
      .toBeLessThanOrEqual(screen * 0.03);

    expect(label.left, 'label starts off the left edge').toBeGreaterThanOrEqual(0);

    const overlapsSideways = label.left < text.right && text.left < label.right;
    if (overlapsSideways) {
      expect(label.bottom, 'label runs into the text').toBeLessThanOrEqual(text.top);
    }
  });
}
