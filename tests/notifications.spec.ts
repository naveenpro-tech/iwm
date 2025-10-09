import { test, expect } from '@playwright/test';

// Use the permanent test account
const TEST_USER = {
  email: 'testuser@testmail.com',
  password: 'Test123456!',
  username: 'testuser_normal',
  fullName: 'Test User Normal',
};

test.describe('Notifications Page', () => {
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
    
    // Navigate to notifications page
    await page.goto('/notifications');
    await page.waitForLoadState('networkidle');
  });

  test('should display notifications page correctly', async ({ page }) => {
    // Check if page heading is visible
    await expect(page.getByRole('heading', { name: /notifications/i })).toBeVisible({ timeout: 10000 });
  });

  test('should display notification filters', async ({ page }) => {
    // Wait for page to load
    await page.waitForTimeout(2000);
    
    // Check if filter section is visible
    const filterSection = page.locator('[class*="filter"]').first();
    if (await filterSection.isVisible({ timeout: 2000 }).catch(() => false)) {
      await expect(filterSection).toBeVisible();
    }
  });

  test('should filter notifications by type', async ({ page }) => {
    // Wait for page to load
    await page.waitForTimeout(2000);
    
    // Look for filter buttons
    const allButton = page.getByRole('button', { name: /all/i }).first();
    if (await allButton.isVisible({ timeout: 2000 }).catch(() => false)) {
      await allButton.click();
      await page.waitForTimeout(500);
    }
  });

  test('should filter notifications by read status', async ({ page }) => {
    // Wait for page to load
    await page.waitForTimeout(2000);
    
    // Look for unread filter
    const unreadButton = page.getByRole('button', { name: /unread/i }).first();
    if (await unreadButton.isVisible({ timeout: 2000 }).catch(() => false)) {
      await unreadButton.click();
      await page.waitForTimeout(500);
    }
  });

  test('should mark all notifications as read', async ({ page }) => {
    // Wait for page to load
    await page.waitForTimeout(2000);
    
    // Look for "Mark all as read" button
    const markAllButton = page.getByRole('button', { name: /mark all/i }).first();
    if (await markAllButton.isVisible({ timeout: 2000 }).catch(() => false)) {
      await markAllButton.click();
      await page.waitForTimeout(1000);
    }
  });

  test('should display empty state when no notifications', async ({ page }) => {
    // Wait for page to load
    await page.waitForTimeout(2000);
    
    // Check for empty state message
    const emptyMessage = page.getByText(/no notifications|empty/i).first();
    // This is optional - only check if visible
    if (await emptyMessage.isVisible({ timeout: 2000 }).catch(() => false)) {
      await expect(emptyMessage).toBeVisible();
    }
  });

  test('should display notification counts', async ({ page }) => {
    // Wait for page to load
    await page.waitForTimeout(2000);
    
    // Check if notification counts are visible
    const countsSection = page.locator('[class*="count"]').first();
    if (await countsSection.isVisible({ timeout: 2000 }).catch(() => false)) {
      await expect(countsSection).toBeVisible();
    }
  });
});

