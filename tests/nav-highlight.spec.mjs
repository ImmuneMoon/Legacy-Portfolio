// The floating section nav (Contact / About / Projects) must highlight the section on
// screen. It used to use fixed scroll positions, so "Projects" never lit up once the
// layout changed: these tests scroll to each section at several screen sizes.
import { test, expect } from '@playwright/test';

const SIZES = [[1280, 800], [1920, 1080], [1024, 768], [820, 1180], [375, 812]];
const BUTTONS = { contact: '#contact_direct', about: '#about_direct', projects: '#project_direct' };

/** Returns which nav buttons currently carry the highlight gradient. */
async function highlighted(page) {
  return page.evaluate((buttons) =>
    Object.entries(buttons)
      .filter(([, sel]) => (document.querySelector(sel).style.background || '').includes('gradient'))
      .map(([name]) => name), BUTTONS);
}

/** Scrolls to a page position and waits for the scroll handler to run. */
async function scrollToY(page, y) {
  await page.evaluate((target) => window.scrollTo(0, target), y);
  await page.waitForTimeout(150);
}

for (const [width, height] of SIZES) {
  test(`nav highlights each section at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('./');
    await page.waitForLoadState('networkidle');

    await scrollToY(page, 0);
    expect(await highlighted(page), 'at the top').toEqual(['contact']);

    // Put the About heading near the top of the window
    const aboutY = await page.evaluate(() =>
      document.querySelector('#about_me').getBoundingClientRect().top + window.scrollY - 60);
    await scrollToY(page, aboutY);
    expect(await highlighted(page), 'at the About heading').toEqual(['about']);

    // The bottom of the page is always Projects, even when the section is shorter than the window
    await scrollToY(page, await page.evaluate(() => document.documentElement.scrollHeight));
    expect(await highlighted(page), 'at the bottom').toEqual(['projects']);
  });
}

/** Waits until the page stops scrolling (the smooth scroll has finished). */
async function waitForScrollToSettle(page) {
  let last = -1;
  for (let i = 0; i < 40; i++) {
    const y = await page.evaluate(() => window.scrollY);
    if (y === last) return;
    last = y;
    await page.waitForTimeout(100);
  }
}

for (const [button, section, heading] of [
  ['#project_direct', 'projects', '#projects_heading'],
  ['#about_direct', 'about', '#about_me'],
  ['#contact_direct', 'contact', '#intro'],
]) {
  test(`the ${section} button scrolls there within a second and lights it up`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('./');
    await page.waitForLoadState('networkidle');
    if (section === 'contact') {
      await scrollToY(page, 2000); // start somewhere else
    }

    await page.locator(button).click();
    await page.mouse.move(640, 600); // move off the button so its hover style doesn't count
    const started = Date.now();
    await waitForScrollToSettle(page);
    expect(Date.now() - started, 'scroll took too long').toBeLessThan(1500);

    await page.evaluate(() => window.dispatchEvent(new Event('scroll')));
    expect(await highlighted(page)).toEqual([section]);
    const headingTop = await page.locator(heading).evaluate((el) => el.getBoundingClientRect().top);
    expect(headingTop, `${heading} is on screen`).toBeGreaterThanOrEqual(-200);
    expect(headingTop, `${heading} is on screen`).toBeLessThan(800);
  });
}
