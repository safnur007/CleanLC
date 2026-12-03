import { test, expect } from '@playwright/test';

const anchorTop = (page, section) => page.evaluate((id) => ({
  section: document.getElementById(id)?.getBoundingClientRect().top,
  header: document.querySelector('.public-header')?.getBoundingClientRect().bottom,
}), section);

async function expectAnchor(page, section) {
  await expect.poll(async () => {
    const { section: top, header } = await anchorTop(page, section);
    return Math.round(top - header);
  }).toBeGreaterThanOrEqual(8);
  await expect.poll(async () => {
    const { section: top, header } = await anchorTop(page, section);
    return Math.round(top - header);
  }).toBeLessThanOrEqual(17);
}

test('hero masks stagger, settle, and stay readable through resizing and reduced motion', async ({ page }) => {
  await page.goto('/');
  const heading = page.getByRole('heading', { level: 1 });
  const lines = heading.locator('.line-ink');
  await expect(lines).toHaveCount(2);
  const delays = await lines.evaluateAll(nodes => nodes.map(node => parseFloat(getComputedStyle(node).animationDelay)));
  expect(delays[1] - delays[0]).toBeGreaterThan(.08);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(lines.last()).toHaveCSS('transform', 'none');
  await expect(lines.last()).toHaveCSS('opacity', '1');
  await expect(heading).toHaveAccessibleName('Clean documents. Confident exports.');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(lines.first()).toHaveCSS('animation-name', 'none');
  await expect(page.locator('.hero-travel')).toHaveCSS('animation-name', 'none');
  await expect(page.getByRole('link', { name: 'Launch interactive demo' }).first()).toBeEnabled();
});

test('anchors stay below sticky navigation and history restores public positions', async ({ page }) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Product', exact: true });
  await nav.getByRole('link', { name: 'Workflow' }).click();
  await expect(page).toHaveURL(/#workflow$/);
  await expectAnchor(page, 'workflow');
  await expect(nav.getByRole('link', { name: 'Workflow' })).toHaveAttribute('aria-current', 'location');
  await nav.getByRole('link', { name: 'Compliance' }).click();
  await expectAnchor(page, 'compliance');
  await page.goBack();
  await expectAnchor(page, 'workflow');
  await page.goForward();
  await expectAnchor(page, 'compliance');
  await nav.getByRole('link', { name: 'Product' }).click();
  await expect(page).toHaveURL(/#product$/);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(2);
  await nav.getByRole('link', { name: 'About' }).click();
  await page.getByRole('link', { name: 'See the workflow' }).click();
  await expectAnchor(page, 'workflow');
  await page.getByRole('link', { name: 'Launch demo', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Export operations' })).toBeVisible();
  await page.goBack();
  await expectAnchor(page, 'workflow');
  await page.goForward();
  await expect(page).toHaveURL(/\/demo$/);
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
});

test('direct hashes, rapid reverse scrolling, and comparison switching settle cleanly', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const section of ['workflow', 'comparison', 'review', 'compliance']) {
    await page.goto('/#' + section);
    await page.reload();
    await expectAnchor(page, section);
  }
  await page.goto('/');
  await page.mouse.wheel(0, 3900);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(500);
  await page.mouse.wheel(0, -5200);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(10);
  await page.getByRole('link', { name: 'Explore the comparison' }).click();
  await expectAnchor(page, 'comparison');
  const group = page.getByRole('group', { name: 'Compare sample fields' });
  for (const label of ['Cartons', 'Shipment date', 'Invoice total', 'Cartons']) await group.getByRole('button', { name: label }).click();
  await expect(group.getByRole('button', { name: 'Cartons' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.compare-result strong')).toHaveText('40 cartons difference');
  await expect(page.locator('.compare-result')).toHaveCSS('opacity', '1');
  expect(errors).toEqual([]);
});

test('motion cleans up on route churn and stays off on coarse touch input', async ({ browser, browserName, page }) => {
  await page.goto('/');
  const stage = page.locator('.perspective-scene.tilt');
  const box = await stage.boundingBox();
  await page.mouse.move(box.x + 32, box.y + 44);
  await expect(stage.locator('.product-preview')).not.toHaveCSS('transform', 'none');
  await page.getByRole('link', { name: 'Launch demo', exact: true }).click();
  await expect(stage).toHaveCount(0);
  await page.getByRole('link', { name: 'Product website' }).click();
  await expect(stage.locator('.product-preview')).toHaveCSS('transform', 'none');
  const context = await browser.newContext({ hasTouch: true, viewport: { width: 390, height: 844 } });
  const mobile = await context.newPage();
  await mobile.goto(await page.url());
  await mobile.getByRole('button', { name: 'Open product navigation' }).tap();
  await mobile.getByRole('navigation', { name: 'Product', exact: true }).getByRole('link', { name: 'Workflow' }).tap();
  await expectAnchor(mobile, 'workflow');
  const startingOffset = await mobile.evaluate(() => scrollY);
  if (browserName === 'chromium') {
    const input = await context.newCDPSession(mobile);
    await input.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 180, y: 680 }] });
    for (const y of [645, 580, 515, 450, 385, 320, 255]) {
      await input.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 180, y }] });
    }
    await input.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  } else {
    await mobile.keyboard.press('PageDown');
  }
  await expect.poll(() => mobile.evaluate(() => scrollY)).toBeGreaterThan(startingOffset + 150);
  await expect(mobile.locator('.perspective-scene.tilt .product-preview')).toHaveCSS('transform', 'none');
  await context.close();
});
