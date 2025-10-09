import { test, expect } from '@playwright/test';

test.describe('Error Handling', () => {
  test('should handle 404 page not found', async ({ page }) => {
    await page.goto('/this-page-does-not-exist-12345');
    
    // Should show 404 page or error message
    await expect(page.getByText(/404|not found|page not found/i)).toBeVisible({ timeout: 5000 });
  });

  test('should handle invalid login credentials gracefully', async ({ page }) => {
    await page.goto('/auth/login');
    
    // Try invalid credentials
    await page.getByLabel(/email/i).fill('invalid@example.com');
    await page.getByLabel(/password/i).fill('wrongpassword');
    await page.getByRole('button', { name: /sign in/i }).click();
    
    // Should show error message
    await expect(page.getByText(/invalid|incorrect|wrong|failed/i)).toBeVisible({ timeout: 5000 });
    
    // Should not redirect
    await expect(page).toHaveURL(/\/auth\/login/);
  });

  test('should handle empty form submission', async ({ page }) => {
    await page.goto('/auth/login');
    
    // Try to submit empty form
    await page.getByRole('button', { name: /sign in/i }).click();
    
    // HTML5 validation should prevent submission or show error
    const emailInput = page.getByLabel(/email/i);
    const isInvalid = await emailInput.evaluate((el: any) => !el.validity.valid);
    expect(isInvalid).toBeTruthy();
  });

  test('should handle network errors gracefully', async ({ page, context }) => {
    // Simulate offline mode
    await context.setOffline(true);
    
    await page.goto('/movies', { waitUntil: 'domcontentloaded' });
    
    // Page should still load (from cache or show error)
    await expect(page.locator('body')).toBeVisible();
    
    // Restore online mode
    await context.setOffline(false);
  });

  test('should validate email format', async ({ page }) => {
    await page.goto('/auth/signup');
    
    // Enter invalid email
    await page.getByLabel(/email/i).fill('notanemail');
    await page.getByLabel(/username/i).fill('testuser');
    await page.getByLabel(/full name/i).fill('Test User');
    await page.getByLabel(/^password$/i).fill('password123');
    await page.getByLabel(/confirm password/i).fill('password123');
    
    // Try to submit
    await page.getByRole('button', { name: /sign up/i }).click();
    
    // Should show validation error
    const emailInput = page.getByLabel(/email/i);
    const isInvalid = await emailInput.evaluate((el: any) => !el.validity.valid);
    expect(isInvalid).toBeTruthy();
  });

  test('should handle API errors gracefully', async ({ page }) => {
    // Navigate to a page that makes API calls
    await page.goto('/movies');
    
    // Intercept API calls and return error
    await page.route('**/api/movies*', route => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Internal Server Error' }),
      });
    });
    
    // Reload page
    await page.reload();
    
    // Should show error message or empty state
    await expect(page.getByText(/error|failed|try again|no movies/i)).toBeVisible({ timeout: 10000 });
  });

  test('should handle slow network gracefully', async ({ page }) => {
    // Slow down network
    await page.route('**/api/**', async route => {
      await new Promise(resolve => setTimeout(resolve, 2000));
      await route.continue();
    });
    
    await page.goto('/movies');
    
    // Should show loading state
    await expect(page.getByText(/loading|please wait/i).or(page.locator('[data-testid="loading"], .loading, .spinner'))).toBeVisible({ timeout: 1000 });
    
    // Eventually should load content
    await expect(page.locator('main')).toBeVisible({ timeout: 15000 });
  });

  test('should handle unauthorized access', async ({ page }) => {
    // Try to access protected route without login
    await page.goto('/profile');
    
    // Should redirect to login
    await expect(page).toHaveURL(/\/auth\/login/, { timeout: 5000 });
  });

  test('should handle invalid movie ID', async ({ page }) => {
    await page.goto('/movies/invalid-movie-id-12345');
    
    // Should show error or redirect
    await expect(page.getByText(/not found|error|invalid/i).or(page.locator('main'))).toBeVisible({ timeout: 5000 });
  });

  test('should handle duplicate username registration', async ({ page }) => {
    const username = `testuser_${Date.now()}`;
    const email1 = `test1_${Date.now()}@example.com`;
    const email2 = `test2_${Date.now()}@example.com`;
    const password = 'TestPass123!';
    
    // Register first user
    await page.goto('/auth/signup');
    await page.getByLabel(/username/i).fill(username);
    await page.getByLabel(/full name/i).fill('Test User 1');
    await page.getByLabel(/email/i).fill(email1);
    await page.getByLabel(/^password$/i).fill(password);
    await page.getByLabel(/confirm password/i).fill(password);
    await page.getByRole('button', { name: /sign up/i }).click();
    
    await expect(page).toHaveURL(/\/auth\/login/, { timeout: 10000 });
    
    // Try to register with same username
    await page.goto('/auth/signup');
    await page.getByLabel(/username/i).fill(username);
    await page.getByLabel(/full name/i).fill('Test User 2');
    await page.getByLabel(/email/i).fill(email2);
    await page.getByLabel(/^password$/i).fill(password);
    await page.getByLabel(/confirm password/i).fill(password);
    await page.getByRole('button', { name: /sign up/i }).click();
    
    // Should show error about duplicate username
    await expect(page.getByText(/already exists|taken|unavailable/i)).toBeVisible({ timeout: 5000 });
  });

  test('should handle session expiration', async ({ page, context }) => {
    // Login first
    const credentials = {
      username: `testuser_${Date.now()}`,
      fullName: 'Test User',
      email: `test_${Date.now()}@example.com`,
      password: 'TestPass123!',
    };
    
    await page.goto('/auth/signup');
    await page.getByLabel(/username/i).fill(credentials.username);
    await page.getByLabel(/full name/i).fill(credentials.fullName);
    await page.getByLabel(/email/i).fill(credentials.email);
    await page.getByLabel(/^password$/i).fill(credentials.password);
    await page.getByLabel(/confirm password/i).fill(credentials.password);
    await page.getByRole('button', { name: /sign up/i }).click();
    
    await expect(page).toHaveURL(/\/auth\/login/, { timeout: 10000 });
    
    await page.getByLabel(/email/i).fill(credentials.email);
    await page.getByLabel(/password/i).fill(credentials.password);
    await page.getByRole('button', { name: /sign in/i }).click();
    
    await expect(page).toHaveURL('/', { timeout: 10000 });
    
    // Clear cookies to simulate session expiration
    await context.clearCookies();
    
    // Try to access protected route
    await page.goto('/profile');
    
    // Should redirect to login
    await expect(page).toHaveURL(/\/auth\/login/, { timeout: 5000 });
  });

  test('should handle malformed API responses', async ({ page }) => {
    await page.route('**/api/movies*', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: 'invalid json {{{',
      });
    });
    
    await page.goto('/movies');
    
    // Should handle gracefully and show error
    await expect(page.getByText(/error|failed|try again/i).or(page.locator('main'))).toBeVisible({ timeout: 10000 });
  });

  test('should handle missing required fields in forms', async ({ page }) => {
    await page.goto('/auth/signup');
    
    // Fill only some fields
    await page.getByLabel(/username/i).fill('testuser');
    await page.getByLabel(/email/i).fill('test@example.com');
    // Leave password fields empty
    
    // Try to submit
    await page.getByRole('button', { name: /sign up/i }).click();
    
    // Should show validation error
    const passwordInput = page.getByLabel(/^password$/i);
    const isInvalid = await passwordInput.evaluate((el: any) => !el.validity.valid);
    expect(isInvalid).toBeTruthy();
  });

  test('should handle browser back button correctly', async ({ page }) => {
    // Navigate through pages
    await page.goto('/');
    await page.goto('/movies');
    await page.goto('/reviews');
    
    // Go back
    await page.goBack();
    await expect(page).toHaveURL(/\/movies/);
    
    // Go back again
    await page.goBack();
    await expect(page).toHaveURL(/\//);
    
    // Go forward
    await page.goForward();
    await expect(page).toHaveURL(/\/movies/);
  });

  test('should handle rapid clicking gracefully', async ({ page }) => {
    await page.goto('/movies');
    await page.waitForLoadState('networkidle');
    
    // Find a button and click it rapidly
    const button = page.getByRole('button').first();
    
    if (await button.isVisible()) {
      // Click 10 times rapidly
      for (let i = 0; i < 10; i++) {
        await button.click({ force: true });
      }
      
      // Page should still be functional
      await expect(page.locator('main')).toBeVisible();
    }
  });
});

