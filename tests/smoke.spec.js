// @ts-check
import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  page.on('pageerror', (error) => {
    throw error;
  });
});

test('the intake form loads with its commit tag', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'Request a feature' })).toBeVisible();
  await expect(page.locator('meta[name="flowdex-commit"]')).toHaveAttribute('content', /\S+/);
  await expect(page.locator('#build-ref')).not.toBeEmpty();
  await expect(page.getByRole('list', { name: 'Progress' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Your requests' })).toBeVisible();
  await expect(page.getByText('No requests yet.')).toBeVisible();
});

test('the first Tab reaches the skip link', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to the request form' })).toBeFocused();
});

test('an empty submit ties each error to its field and focuses the first', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Review request' }).click();

  const title = page.getByRole('textbox', { name: 'Title' });
  await expect(title).toBeFocused();
  await expect(title).toHaveAttribute('aria-invalid', 'true');
  await expect(title).toHaveAccessibleDescription(/Add a title/);
  await expect(page.locator('#title-error')).toBeVisible();

  await expect(page.getByRole('combobox', { name: 'Product area' })).toHaveAttribute(
    'aria-invalid',
    'true',
  );
  await expect(
    page.getByRole('group', { name: 'Who does this affect?' }),
  ).toHaveAccessibleDescription(/Choose who this affects/);
});

test('a complete request clears the errors and announces the next step', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Review request' }).click();
  await page.getByRole('textbox', { name: 'Title' }).fill('Export reports as CSV');
  await page.getByRole('combobox', { name: 'Product area' }).selectOption('reports');
  await page.getByRole('radio', { name: 'My team' }).check();
  await page.getByRole('button', { name: 'Review request' }).click();

  await expect(page.getByRole('textbox', { name: 'Title' })).not.toHaveAttribute('aria-invalid');
  await expect(page.locator('#title-error')).toBeHidden();
  await expect(page.getByRole('status')).toContainText('ready to review');
});

test('the baseline page shows every component', async ({ page }) => {
  await page.goto('/baseline/');
  await expect(page.getByRole('heading', { level: 1, name: 'Design baseline' })).toBeVisible();
  for (const name of [
    'colors',
    'type',
    'space',
    'button',
    'field',
    'alert',
    'steps',
    'summary',
    'request-list',
  ]) {
    await expect(page.locator(`[data-component="${name}"]`)).toBeVisible();
  }
});

for (const width of [320, 390, 1440]) {
  test(`no sideways scrolling at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ['/', '/baseline/']) {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `${path} at ${width} px`).toBeLessThanOrEqual(0);
    }
  });
}
