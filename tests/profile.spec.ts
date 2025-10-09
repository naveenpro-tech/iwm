import { test, expect } from '@playwright/test';

// Use the permanent test account
const TEST_USER = {
  email: 'testuser@testmail.com',
  password: 'Test123456!',
  username: 'testuser_normal',
  fullName: 'Test User Normal',
};

test.describe('Profile Page', () => {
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
    
    // Navigate to profile page
    await page.goto('/profile');
    await page.waitForLoadState('networkidle');
  });

  test('should display profile page correctly', async ({ page }) => {
    // Check if profile header is visible
    await expect(page.getByText(TEST_USER.username)).toBeVisible();
    
    // Check if navigation tabs are visible
    await expect(page.getByRole('button', { name: /overview/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /reviews/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /watchlist/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /favorites/i })).toBeVisible();
  });

  test('should display user stats', async ({ page }) => {
    // Wait for stats to load
    await page.waitForTimeout(2000);
    
    // Check if stats are visible (they should show numbers, even if 0)
    const statsSection = page.locator('[class*="stats"]').first();
    await expect(statsSection).toBeVisible({ timeout: 5000 });
  });

  test('should open edit profile modal', async ({ page }) => {
    // Click edit profile button
    await page.getByRole('button', { name: /edit profile/i }).click();
    
    // Check if modal is visible
    await expect(page.getByText('Edit Profile')).toBeVisible();
    
    // Check if form fields are visible
    await expect(page.getByLabel(/full name/i)).toBeVisible();
    await expect(page.getByLabel(/bio/i)).toBeVisible();
    await expect(page.getByLabel(/location/i)).toBeVisible();
    await expect(page.getByLabel(/website/i)).toBeVisible();
  });

  test('should update profile information', async ({ page }) => {
    // Click edit profile button
    await page.getByRole('button', { name: /edit profile/i }).click();
    
    // Wait for modal to be visible
    await expect(page.getByText('Edit Profile')).toBeVisible();
    
    // Update profile fields
    const newBio = `Updated bio at ${Date.now()}`;
    const newLocation = 'San Francisco, CA';
    
    await page.getByLabel(/bio/i).fill(newBio);
    await page.getByLabel(/location/i).fill(newLocation);
    
    // Save changes
    await page.getByRole('button', { name: /save changes/i }).click();
    
    // Wait for modal to close
    await expect(page.getByText('Edit Profile')).not.toBeVisible({ timeout: 10000 });
    
    // Verify changes are reflected (reload page to ensure data was saved)
    await page.reload();
    await page.waitForLoadState('networkidle');
    
    // Check if updated bio is visible
    await expect(page.getByText(newBio)).toBeVisible({ timeout: 5000 });
  });

  test('should cancel profile edit', async ({ page }) => {
    // Click edit profile button
    await page.getByRole('button', { name: /edit profile/i }).click();
    
    // Wait for modal to be visible
    await expect(page.getByText('Edit Profile')).toBeVisible();
    
    // Make some changes
    await page.getByLabel(/bio/i).fill('This should not be saved');
    
    // Click cancel
    await page.getByRole('button', { name: /cancel/i }).click();
    
    // Modal should close
    await expect(page.getByText('Edit Profile')).not.toBeVisible({ timeout: 5000 });
  });

  test('should validate bio character limit', async ({ page }) => {
    // Click edit profile button
    await page.getByRole('button', { name: /edit profile/i }).click();
    
    // Wait for modal to be visible
    await expect(page.getByText('Edit Profile')).toBeVisible();
    
    // Fill bio with text
    const bioText = 'A'.repeat(100);
    await page.getByLabel(/bio/i).fill(bioText);
    
    // Check character count is displayed
    await expect(page.getByText(/100\/500 characters/i)).toBeVisible();
  });

  test('should navigate between profile sections', async ({ page }) => {
    // Click on Reviews tab
    await page.getByRole('button', { name: /reviews/i }).click();
    await page.waitForTimeout(500);
    
    // Click on Watchlist tab
    await page.getByRole('button', { name: /watchlist/i }).click();
    await page.waitForTimeout(500);
    
    // Click on Favorites tab
    await page.getByRole('button', { name: /favorites/i }).click();
    await page.waitForTimeout(500);
    
    // Click back to Overview tab
    await page.getByRole('button', { name: /overview/i }).click();
    await page.waitForTimeout(500);
  });

  test('should display avatar', async ({ page }) => {
    // Check if avatar image is visible
    const avatar = page.locator('img[alt*="' + TEST_USER.fullName + '"], img[alt*="Avatar"]').first();
    await expect(avatar).toBeVisible({ timeout: 5000 });
  });

  test('should display member since date', async ({ page }) => {
    // Check if "Joined" text is visible
    await expect(page.getByText(/joined/i)).toBeVisible();
  });
});

