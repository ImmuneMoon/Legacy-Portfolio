// The sandwich button shows the contact info on small screens. These tests cover the ways it
// used to fail on phones: taps on the button's edge, scrolling, and address-bar resizes.
import { test, expect } from '@playwright/test';

const PHONE = { width: 375, height: 812 };

test.describe('small screen contact menu', () => {
  test.use({ viewport: PHONE, hasTouch: true, isMobile: true });

  test.beforeEach(async ({ page }) => {
    await page.goto('./');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('#contact')).toBeHidden();
  });

  test('a tap on the edge of the button opens it, and a second tap closes it', async ({ page }) => {
    const button = page.locator('#sandwich_menu');
    const box = await button.boundingBox();
    // Tap near the button's corner, away from the icon image
    await page.touchscreen.tap(box.x + 2, box.y + 2);
    await expect(page.locator('#contact')).toBeVisible();
    await expect(button).toHaveAttribute('aria-expanded', 'true');

    await button.tap();
    await expect(page.locator('#contact')).toBeHidden();
    await expect(button).toHaveAttribute('aria-expanded', 'false');
  });

  test('it stays open while scrolling and when the address bar changes the height', async ({ page }) => {
    await page.locator('#sandwich_menu').tap();
    await expect(page.locator('#contact')).toBeVisible();

    await page.mouse.wheel(0, 300);
    await page.evaluate(() => window.dispatchEvent(new Event('scroll')));
    await page.setViewportSize({ width: PHONE.width, height: PHONE.height - 60 }); // address bar shown
    await page.waitForTimeout(200);
    await expect(page.locator('#contact')).toBeVisible();
  });

  test('a tap outside the header closes it, a tap on the email does not', async ({ page }) => {
    await page.locator('#sandwich_menu').tap();
    await page.locator('#email').tap();
    await expect(page.locator('#contact')).toBeVisible();

    await page.locator('#intro').tap();
    await expect(page.locator('#contact')).toBeHidden();
  });

  test('the open menu fits the screen, email included', async ({ page }) => {
    await page.locator('#sandwich_menu').tap();
    for (const selector of ['#email', '#github']) {
      const box = await page.locator(selector).boundingBox();
      expect(box.x, `${selector} starts off the left edge`).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width, `${selector} ends off the right edge`).toBeLessThanOrEqual(PHONE.width);
    }
  });
});

test('wide screens show the contact info and hide the sandwich button', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('./');
  await expect(page.locator('#contact')).toBeVisible();
  await expect(page.locator('#sandwich_menu')).toBeHidden();
});
