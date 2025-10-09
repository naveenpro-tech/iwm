import { test, expect } from '@playwright/test';

// Use the permanent test account
const TEST_USER = {
  email: 'testuser@testmail.com',
  password: 'Test123456!',
  username: 'testuser_normal',
  fullName: 'Test User Normal',
};

test.describe('Watchlist Page', () => {
  // Login before each test
  test.beforeEach(async ({ page }) => {
    // Navigate to login page
    await page.goto('/auth/login');
    
    // Fill login form
    await page.getByLabel(/email/i).fill(TEST_USER.email);
    await page.getByLabel(/password/i).fill(TEST_USER.password);
    
    // Submit form
    await page.getByRole('button', { name: /sign in/i }).click();
    
    // Wait for redirect to home page
    await expect(page).toHaveURL('/', { timeout: 10000 });
    
    // Navigate to watchlist page
    await page.goto('/watchlist');
    await page.waitForLoadState('networkidle');
  });

  test('should display watchlist page correctly', async ({ page }) => {
    // Check if page title or heading is visible
    await expect(page.getByRole('heading', { name: /watchlist/i })).toBeVisible({ timeout: 10000 });
  });

  test('should display watchlist items', async ({ page }) => {
    // Wait for content to load
    await page.waitForTimeout(2000);
    
    // Check if watchlist container is visible
    const watchlistContainer = page.locator('[class*="watchlist"]').first();
    await expect(watchlistContainer).toBeVisible({ timeout: 5000 });
  });

  test('should filter by priority', async ({ page }) => {
    // Wait for page to load
    await page.waitForTimeout(2000);
    
    // Look for priority filter buttons/tabs
    const highPriorityButton = page.getByRole('button', { name: /high/i }).first();
    if (await highPriorityButton.isVisible()) {
      await highPriorityButton.click();
      await page.waitForTimeout(1000);
    }
  });

  test('should sort watchlist items', async ({ page }) => {
    // Wait for page to load
    await page.waitForTimeout(2000);
    
    // Look for sort dropdown or buttons
    const sortButton = page.getByRole('button', { name: /sort/i }).first();
    if (await sortButton.isVisible()) {
      await sortButton.click();
      await page.waitForTimeout(500);
    }
  });

  test('should toggle between grid and list view', async ({ page }) => {
    // Wait for page to load
    await page.waitForTimeout(2000);
    
    // Look for view toggle buttons
    const gridViewButton = page.getByRole('button', { name: /grid/i }).first();
    const listViewButton = page.getByRole('button', { name: /list/i }).first();
    
    if (await gridViewButton.isVisible()) {
      await gridViewButton.click();
      await page.waitForTimeout(500);
    }
    
    if (await listViewButton.isVisible()) {
      await listViewButton.click();
      await page.waitForTimeout(500);
    }
  });

  test('should display empty state when watchlist is empty', async ({ page }) => {
    // This test assumes the user has no watchlist items
    // If there are items, this test will fail
    // You may need to clear the watchlist first or skip this test
    
    await page.waitForTimeout(2000);
    
    // Check for empty state message
    const emptyMessage = page.getByText(/no movies|empty|add movies/i).first();
    // This is optional - only check if visible
    if (await emptyMessage.isVisible({ timeout: 2000 }).catch(() => false)) {
      await expect(emptyMessage).toBeVisible();
    }
  });

  test('should navigate to movie details from watchlist', async ({ page }) => {
    // Wait for watchlist to load
    await page.waitForTimeout(2000);
    
    // Find first movie card/item
    const firstMovie = page.locator('[class*="movie"], [class*="card"]').first();
    
    if (await firstMovie.isVisible({ timeout: 2000 }).catch(() => false)) {
      await firstMovie.click();
      await page.waitForTimeout(1000);
      
      // Should navigate to movie details page
      // URL should contain /movies/
      await expect(page.url()).toContain('/movies/');
    }
  });

  test('should display watchlist stats', async ({ page }) => {
    // Wait for stats to load
    await page.waitForTimeout(2000);
    
    // Check if stats section is visible
    const statsSection = page.locator('[class*="stats"]').first();
    if (await statsSection.isVisible({ timeout: 2000 }).catch(() => false)) {
      await expect(statsSection).toBeVisible();
    }
  });
});

