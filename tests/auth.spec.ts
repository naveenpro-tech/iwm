import { test, expect } from '@playwright/test';

// Helper function to generate random credentials
function generateRandomCredentials() {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(7);
  return {
    username: `testuser_${timestamp}_${random}`,
    fullName: `Test User ${timestamp}`,
    email: `testuser_${timestamp}_${random}@testmail.com`,
    password: `rmrnn0077`,
  };
}

test.describe('Authentication Flow', () => {
  let credentials: ReturnType<typeof generateRandomCredentials>;

  test.beforeEach(() => {
    credentials = generateRandomCredentials();
  });

  test('should display signup page correctly', async ({ page }) => {
    await page.goto('/auth/signup');
    
    // Check page title
    await expect(page).toHaveTitle(/Create an Account|Sign Up/i);
    
    // Check form elements are present
    await expect(page.getByLabel(/username/i)).toBeVisible();
    await expect(page.getByLabel(/full name/i)).toBeVisible();
    await expect(page.getByLabel(/email/i)).toBeVisible();
    await expect(page.getByLabel(/^password$/i)).toBeVisible();
    await expect(page.getByLabel(/confirm password/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /sign up/i })).toBeVisible();
  });

  test('should validate password requirements', async ({ page }) => {
    await page.goto('/auth/signup');
    
    // Fill form with short password
    await page.getByLabel(/username/i).fill(credentials.username);
    await page.getByLabel(/full name/i).fill(credentials.fullName);
    await page.getByLabel(/email/i).fill(credentials.email);
    await page.getByLabel(/^password$/i).fill('123');
    await page.getByLabel(/confirm password/i).fill('123');
    
    // Try to submit
    await page.getByRole('button', { name: /sign up/i }).click();
    
    // Should show error about password length
    await expect(page.getByText(/at least 6 characters/i)).toBeVisible();
  });

  test('should validate password confirmation', async ({ page }) => {
    await page.goto('/auth/signup');
    
    // Fill form with mismatched passwords
    await page.getByLabel(/username/i).fill(credentials.username);
    await page.getByLabel(/full name/i).fill(credentials.fullName);
    await page.getByLabel(/email/i).fill(credentials.email);
    await page.getByLabel(/^password$/i).fill(credentials.password);
    await page.getByLabel(/confirm password/i).fill('DifferentPassword123!');
    
    // Try to submit
    await page.getByRole('button', { name: /sign up/i }).click();
    
    // Should show error about password mismatch
    await expect(page.getByText(/passwords do not match/i)).toBeVisible();
  });

  test('should successfully register a new user', async ({ page }) => {
    await page.goto('/auth/signup');

    // Fill registration form
    await page.getByLabel(/username/i).fill(credentials.username);
    await page.getByLabel(/full name/i).fill(credentials.fullName);
    await page.getByLabel(/email/i).fill(credentials.email);
    await page.getByLabel(/^password$/i).fill(credentials.password);
    await page.getByLabel(/confirm password/i).fill(credentials.password);

    // Submit form
    await page.getByRole('button', { name: /sign up/i }).click();

    // Since email verification is disabled, user is automatically logged in
    // Should redirect to home page
    await expect(page).toHaveURL('/', { timeout: 10000 });

    // Should see the home page content (not landing page)
    await expect(page.getByText(/discover|explore|movies/i)).toBeVisible({ timeout: 5000 });
  });

  test('should display login page correctly', async ({ page }) => {
    await page.goto('/auth/login');
    
    // Check page title
    await expect(page).toHaveTitle(/Sign In|Login/i);
    
    // Check form elements
    await expect(page.getByLabel(/email/i)).toBeVisible();
    await expect(page.getByLabel(/password/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /sign in/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /sign up/i })).toBeVisible();
  });

  test('should show error for invalid credentials', async ({ page }) => {
    await page.goto('/auth/login');
    
    // Try to login with invalid credentials
    await page.getByLabel(/email/i).fill('invalid@example.com');
    await page.getByLabel(/password/i).fill('wrongpassword');
    await page.getByRole('button', { name: /sign in/i }).click();
    
    // Should show error message
    await expect(page.getByText(/invalid|incorrect|wrong/i)).toBeVisible({ timeout: 5000 });
  });

  test('complete auth flow: signup and login', async ({ page }) => {
    // Step 1: Register (user is automatically logged in after signup)
    await page.goto('/auth/signup');
    await page.getByLabel(/username/i).fill(credentials.username);
    await page.getByLabel(/full name/i).fill(credentials.fullName);
    await page.getByLabel(/email/i).fill(credentials.email);
    await page.getByLabel(/^password$/i).fill(credentials.password);
    await page.getByLabel(/confirm password/i).fill(credentials.password);
    await page.getByRole('button', { name: /sign up/i }).click();

    // Since email verification is disabled, user is automatically logged in
    // Should redirect to home page
    await expect(page).toHaveURL('/', { timeout: 10000 });

    // Should show user is logged in
    await expect(page.getByText(/discover|explore|movies/i)).toBeVisible({ timeout: 5000 });

    // Step 2: Logout
    await page.getByRole('button', { name: /profile|account|menu/i }).click();
    await page.getByRole('menuitem', { name: /log out|sign out/i }).click();

    // Should redirect to landing page
    await expect(page).toHaveURL('/', { timeout: 5000 });
    await expect(page.getByText(/join|sign up|get started/i)).toBeVisible({ timeout: 5000 });
  });

  test('should persist session after page reload', async ({ page }) => {
    // Signup (user is automatically logged in)
    await page.goto('/auth/signup');
    await page.getByLabel(/username/i).fill(credentials.username);
    await page.getByLabel(/full name/i).fill(credentials.fullName);
    await page.getByLabel(/email/i).fill(credentials.email);
    await page.getByLabel(/^password$/i).fill(credentials.password);
    await page.getByLabel(/confirm password/i).fill(credentials.password);
    await page.getByRole('button', { name: /sign up/i }).click();

    // Should redirect to home page
    await expect(page).toHaveURL('/', { timeout: 10000 });

    // Reload the page
    await page.reload();

    // Should still be logged in and on home page
    await expect(page).toHaveURL('/', { timeout: 5000 });
    await expect(page.getByText(/discover|explore|movies/i)).toBeVisible({ timeout: 5000 });
  });

  test('should logout successfully', async ({ page }) => {
    // Signup (user is automatically logged in)
    await page.goto('/auth/signup');
    await page.getByLabel(/username/i).fill(credentials.username);
    await page.getByLabel(/full name/i).fill(credentials.fullName);
    await page.getByLabel(/email/i).fill(credentials.email);
    await page.getByLabel(/^password$/i).fill(credentials.password);
    await page.getByLabel(/confirm password/i).fill(credentials.password);
    await page.getByRole('button', { name: /sign up/i }).click();

    // Should redirect to home page
    await expect(page).toHaveURL('/', { timeout: 10000 });

    // Find and click logout button in profile dropdown
    await page.getByRole('button', { name: /profile|account|menu/i }).first().click();
    await page.getByRole('menuitem', { name: /log out|sign out/i }).click();

    // Should redirect to landing page
    await expect(page).toHaveURL('/', { timeout: 5000 });
    await expect(page.getByText(/join|sign up|get started/i)).toBeVisible({ timeout: 5000 });
  });

  test('should redirect to login when accessing protected route', async ({ page }) => {
    // Try to access a protected route without being logged in
    await page.goto('/profile');
    
    // Should redirect to login
    await expect(page).toHaveURL(/\/auth\/login/, { timeout: 5000 });
  });

  test('should redirect to home when accessing auth pages while logged in', async ({ page }) => {
    // Signup (user is automatically logged in)
    await page.goto('/auth/signup');
    await page.getByLabel(/username/i).fill(credentials.username);
    await page.getByLabel(/full name/i).fill(credentials.fullName);
    await page.getByLabel(/email/i).fill(credentials.email);
    await page.getByLabel(/^password$/i).fill(credentials.password);
    await page.getByLabel(/confirm password/i).fill(credentials.password);
    await page.getByRole('button', { name: /sign up/i }).click();

    // Should redirect to home page
    await expect(page).toHaveURL('/', { timeout: 10000 });

    // Try to access login page while logged in
    await page.goto('/auth/login');

    // Should redirect back to home
    await expect(page).toHaveURL('/', { timeout: 5000 });
  });
});

