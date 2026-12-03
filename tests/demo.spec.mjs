import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const sample = '/demo/cases/cl-014';

test('complete desktop sample audit, evidence, amendment, report, and reset', async ({ page, baseURL }) => {
  const errors = [];
  const unexpected = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (entry) => { if (entry.type() === 'error' || entry.type() === 'warning') errors.push(entry.text()); });
  page.on('request', (request) => {
    if (new URL(request.url()).origin !== new URL(baseURL).origin) unexpected.push(request.url());
  });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Clean documents.*Confident exports/);
  await page.getByRole('group', { name: 'Compare sample fields' }).getByRole('button', { name: 'Cartons' }).click();
  await expect(page.getByText('40 cartons difference', { exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Launch interactive demo' }).first().click();
  await expect(page).toHaveURL(/\/demo$/);
  await expect(page.getByRole('heading', { name: 'Export operations' })).toBeVisible();
  await page.getByRole('link', { name: 'View export cases' }).click();
  const search = page.getByRole('textbox', { name: 'Search export cases' });
  await search.pressSequentially('unknown');
  await expect(page.getByRole('heading', { name: 'No matching export cases' })).toBeVisible();
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await page.getByRole('button', { name: 'Export value' }).click();
  await expect(page.getByRole('row').nth(1)).toContainText('LC-BD-26-019');
  await search.pressSequentially('Meghna');
  await page.getByRole('combobox', { name: 'Audit status' }).selectOption('critical');
  await page.getByRole('combobox', { name: 'Finding severity' }).selectOption('critical');
  await expect(page.getByText('1 of 3 cases')).toBeVisible();
  await page.getByRole('link', { name: 'LC-BD-26-014', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Run demo audit' })).toBeDisabled();
  await page.getByRole('button', { name: 'Load sample export bundle' }).click();
  await expect(page.getByText('6 / 6 staged')).toBeVisible();
  await page.getByRole('button', { name: 'Run demo audit' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByRole('dialog').getByRole('list').getByText('Simulating field extraction', { exact: true })).toBeVisible();
  await expect(page).toHaveURL(/\/audit$/);
  await expect(page.getByText('Simulated audit complete.', { exact: false })).toBeVisible();
  await expect(page.locator('mark')).toContainText('USD 88,400.00');
  await page.getByRole('button', { name: 'Letter of Credit', exact: true }).click();
  await expect(page.locator('mark')).toContainText('USD 86,400.00');
  await page.getByRole('button', { name: 'Next document page' }).click();
  await expect(page.getByText('Page 2 of 2')).toBeVisible();
  await page.getByRole('combobox', { name: 'Audit findings' }).selectOption('1');
  await expect(page.locator('mark')).toContainText('1,240 cartons');
  await page.getByRole('combobox', { name: 'Audit findings' }).selectOption('0');
  await page.getByRole('button', { name: 'Accept for review' }).click();
  await page.getByRole('textbox', { name: 'Reviewer note' }).fill('Confirm with the invoice issuer.');
  await page.getByRole('button', { name: 'Mark as reviewed' }).click();
  await expect(page.getByText('Human review recorded · Accepted for review')).toBeVisible();
  const amendment = page.getByRole('button', { name: 'Preview amendment' });
  await amendment.click();
  await expect(page.getByRole('dialog')).toContainText('USD 88,400.00');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(amendment).toBeFocused();
  await page.getByRole('link', { name: 'View audit report' }).click();
  await expect(page.getByText('SIMULATED SAMPLE · NOT A BANK-APPROVED DOCUMENT')).toBeVisible();
  await expect(page.getByText('Reviewer note · Confirm with the invoice issuer.')).toBeVisible();
  await page.emulateMedia({ media: 'print' });
  await expect(page.getByRole('button', { name: 'Print / save PDF' })).toBeHidden();
  await expect(page.getByRole('heading', { name: 'Pre-bank audit report' })).toBeVisible();
  await page.emulateMedia({ media: 'screen' });
  await page.getByRole('button', { name: 'Reset demo' }).click();
  await page.getByRole('button', { name: 'Reset sample workspace' }).click();
  await expect(page).toHaveURL(/\/demo$/);
  await page.goto(sample + '/report');
  await expect(page.getByText('Confirm with the invoice issuer.', { exact: false })).toHaveCount(0);
  await expect(page.getByText('Human review pending · Decision pending', { exact: false }).first()).toBeVisible();
  expect(errors).toEqual([]);
  expect(unexpected).toEqual([]);
});

test('file selection and drag-and-drop display names, refresh resets state', async ({ page }) => {
  await page.goto(sample);
  await page.getByLabel('Choose EXP Form').setInputFiles({
    name: 'operator-local.pdf', mimeType: 'application/pdf', buffer: Buffer.from('Not document input'),
  });
  await expect(page.getByText('operator-local.pdf', { exact: true })).toBeVisible();
  const transfer = await page.evaluateHandle(() => {
    const data = new DataTransfer();
    data.items.add(new File(['Unprocessed sample'], 'local-origin.pdf', { type: 'application/pdf' }));
    return data;
  });
  await page.locator('.slot').filter({ hasText: 'Certificate of Origin' }).dispatchEvent('drop', { dataTransfer: transfer });
  await expect(page.getByText('local-origin.pdf', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Remove EXP Form' }).click();
  await expect(page.getByRole('button', { name: 'Run demo audit' })).toBeDisabled();
  await page.getByLabel('Replace Certificate of Origin').setInputFiles({
    name: 'replacement-origin.pdf', mimeType: 'application/pdf', buffer: Buffer.from('Fixture content'),
  });
  await expect(page.getByText('replacement-origin.pdf', { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText('replacement-origin.pdf', { exact: true })).toHaveCount(0);
  await expect(page.getByText('4 / 6 staged')).toBeVisible();
  await page.goto('/demo/cases/cl-019/audit');
  await expect(page.getByRole('heading', { name: 'Gross weight differs' })).toBeVisible();
  await expect(page.locator('mark')).toContainText('4,710 kg');
  await page.goto('/demo/cases/cl-022/report');
  await expect(page.getByText('Port of discharge matches')).toBeVisible();
  await page.goto('/demo/cases/unknown');
  await expect(page.getByRole('heading', { name: 'Export case unavailable' })).toBeVisible();
  await expect(page.getByRole('main')).toHaveCount(1);
});

test('mobile quick entry, navigation, and evidence switching', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByRole('link', { name: 'Open sample bundle' }).click();
  await expect(page.getByText('6 / 6 staged')).toBeVisible();
  await page.getByRole('button', { name: 'Run demo audit' }).click();
  await expect(page).toHaveURL(/\/audit$/);
  await expect(page.getByRole('heading', { name: 'Invoice amount mismatch' })).toBeVisible();
  await page.getByRole('button', { name: 'Letter of Credit', exact: true }).click();
  await expect(page.locator('mark')).toBeVisible();
  await expect(page.locator('mark')).toContainText('USD 86,400.00');
  await page.getByRole('button', { name: 'Findings', exact: true }).click();
  await page.getByRole('button', { name: 'Reject suggestion' }).click();
  await expect(page.getByText('Human review pending · Suggestion rejected')).toBeVisible();
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await page.getByRole('link', { name: 'Export cases', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Export cases' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Open navigation' })).toHaveAttribute('aria-expanded', 'false');
});

for (const [width, height] of [[390,844],[768,1024],[1024,900],[1280,800],[1366,768],[1440,900],[1920,1080]]) {
  test('no horizontal overflow across major routes at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height });
    for (const route of ['/', '/about', '/demo', '/demo/cases', sample, sample + '/audit', sample + '/report']) {
      await page.goto(route);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth), route).toBeLessThanOrEqual(width);
    }
  });
}

test('keyboard focus and automated accessibility checks', async ({ page, browserName }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const skipLink = page.getByRole('link', { name: 'Skip to product information' });
  // The Windows WebKit shell omits links from its default Tab sequence.
  if (browserName === 'webkit') await skipLink.focus();
  else await page.keyboard.press('Tab');
  await expect(skipLink).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#product-content$/);
  for (const route of ['/', '/about', '/demo', '/demo/cases', sample, sample + '/audit', sample + '/report']) {
    await page.goto(route);
    const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(result.violations.map(({ id, nodes }) => ({ id, elements: nodes.map(({ target }) => target) })), route).toEqual([]);
  }
});
