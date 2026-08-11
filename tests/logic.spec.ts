import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('https://askbluestg.bcbsa.com/');
  await page.locator('div').filter({ hasText: /^Yes, I have Blue Standard$/ }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Let\'s Get Started' }).click();
  await page.getByRole('radio', { name: 'Federal Employees Health' }).click();
  await page.getByRole('radio', { name: 'I\'m employed' }).click();
  await page.getByRole('radio', { name: 'Department of Defense' }).click();
  await page.getByRole('radio', { name: 'Only I need health care' }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByLabel('Are you currently enrolled in').getByRole('radio', { name: 'Yes' }).click();
  await page.getByLabel('Do you have a chronic').getByRole('radio', { name: 'Yes' }).click();
  await page.getByRole('radio', { name: 'I often visit my doctor' }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('radio', { name: 'Yes, I plan on seeing a' }).click();
  await page.getByRole('radio', { name: 'Yes, I have an upcoming' }).click();
  await page.getByRole('radio', { name: 'Yes, I plan on giving birth' }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('radio', { name: 'I prefer access to brand-name' }).click();
  await page.getByRole('radio', { name: 'Yes, I take specialty drugs.' }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('radio', { name: 'I want flexibility to see' }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.locator('h1')).toContainText('FEP Blue Standard®');
});