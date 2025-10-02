import { test, expect } from '@playwright/test';

test('complete shopping process', async ({ page }) => {
  // Increase timeout for this test
  test.slow();

  // Navigate to the login page
  await page.goto('https://rahulshettyacademy.com/loginpagePractise/');
  await expect(page).toHaveTitle(/LoginPage Practise/);

  // Fill in login credentials
  await page.locator('#username').fill('rahulshettyacademy');
  await page.locator('#password').fill('learning');

  // Click the sign in button
  await page.locator('#signInBtn').click();

  // Wait for navigation and verify successful login by waiting for shop page
  await page.waitForURL('**/angularpractice/shop');
  
  // Wait for products to load and find iPhone X
  await page.waitForSelector('.card-body');
  const cards = page.locator('.card');
  const iphoneCard = cards.filter({ 
    has: page.locator('.card-title'),
    hasText: 'iphone'
  });

  // Add iPhone to cart
  await iphoneCard.locator('button:has-text("Add")').click();

  // Go to checkout (cart)
  await page.locator('a.nav-link.btn.btn-primary').click();

  // Wait for cart page and verify iPhone is in cart
  await page.waitForSelector('h4.media-heading');
  await expect(page.locator('h4.media-heading').first()).toContainText('iphone');

  // Proceed to checkout
  await page.locator('button.btn.btn-success').click();

  // Fill in delivery details and handle dynamic suggestions
  const countryInput = page.locator('#country');
  await countryInput.click();
  await countryInput.type('ind', { delay: 100 }); // Type slower to allow suggestions to appear
  await page.waitForSelector('.suggestions', { timeout: 10000 });
  await page.locator('.suggestions a >> text=India').click();
  
  // Wait for suggestions to disappear
  await page.waitForSelector('.suggestions', { state: 'hidden', timeout: 10000 });
  
  // Accept terms and purchase using JavaScript click for reliability
  await page.evaluate(() => {
    const checkbox = document.querySelector('.checkbox label');
    if (checkbox) (checkbox as HTMLElement).click();
  });
  
  await page.locator('input[type="submit"]').click();

  // Verify success message
  await expect(page.locator('.alert-success')).toContainText('Success', { timeout: 10000 });
});
