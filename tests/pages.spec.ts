import { test, expect } from '@playwright/test';

// Helper to check for console errors
function setupConsoleErrorTracking(page: any) {
  const errors: string[] = [];
  page.on('console', (msg: any) => {
    if (msg.type() === 'error') {
      errors.push(msg.text());
    }
  });
  return errors;
}

test.describe('Page Functionality Tests', () => {
  test('Home page loads correctly', async ({ page }) => {
    const errors = setupConsoleErrorTracking(page);
    
    await page.goto('/');
    
    // Check page loads
    await expect(page).toHaveTitle(/Siddu Platform/i);
    
    // Check main content is visible
    await expect(page.locator('main')).toBeVisible();
    
    // Take screenshot
    await page.screenshot({ path: 'test-results/screenshots/home-page.png', fullPage: true });
    
    // Check for console errors
    expect(errors.filter(e => !e.includes('favicon'))).toHaveLength(0);
  });

  test('Movies page displays and filters work', async ({ page }) => {
    const errors = setupConsoleErrorTracking(page);
    
    await page.goto('/movies');
    
    // Wait for content to load
    await page.waitForLoadState('networkidle');
    
    // Check page title
    await expect(page).toHaveTitle(/Movies|Siddu/i);
    
    // Check movies are displayed (should have movie cards)
    const movieCards = page.locator('[data-testid="movie-card"], .movie-card, article');
    await expect(movieCards.first()).toBeVisible({ timeout: 10000 });
    
    // Test filters if available
    const genreFilter = page.getByRole('button', { name: /genre|filter/i }).first();
    if (await genreFilter.isVisible()) {
      await genreFilter.click();
      await page.waitForTimeout(500);
    }
    
    // Test search if available
    const searchInput = page.getByPlaceholder(/search/i);
    if (await searchInput.isVisible()) {
      await searchInput.fill('RRR');
      await page.waitForTimeout(1000);
    }
    
    // Take screenshot
    await page.screenshot({ path: 'test-results/screenshots/movies-page.png', fullPage: true });
    
    // Check for critical console errors
    const criticalErrors = errors.filter(e => 
      !e.includes('favicon') && 
      !e.includes('404') &&
      e.includes('Error')
    );
    expect(criticalErrors).toHaveLength(0);
  });

  test('Reviews page loads correctly', async ({ page }) => {
    const errors = setupConsoleErrorTracking(page);
    
    await page.goto('/reviews');
    
    await page.waitForLoadState('networkidle');
    
    // Check page loads
    await expect(page.locator('main, [role="main"]')).toBeVisible();
    
    // Take screenshot
    await page.screenshot({ path: 'test-results/screenshots/reviews-page.png', fullPage: true });
    
    expect(errors.filter(e => !e.includes('favicon'))).toHaveLength(0);
  });

  test('Pulse/Social page loads correctly', async ({ page }) => {
    const errors = setupConsoleErrorTracking(page);
    
    await page.goto('/pulse');
    
    await page.waitForLoadState('networkidle');
    
    // Check page loads
    await expect(page.locator('main, [role="main"]')).toBeVisible();
    
    // Take screenshot
    await page.screenshot({ path: 'test-results/screenshots/pulse-page.png', fullPage: true });
    
    expect(errors.filter(e => !e.includes('favicon'))).toHaveLength(0);
  });

  test('Talent Hub page loads correctly', async ({ page }) => {
    const errors = setupConsoleErrorTracking(page);
    
    await page.goto('/talent-hub');
    
    await page.waitForLoadState('networkidle');
    
    // Check page loads
    await expect(page.locator('main, [role="main"]')).toBeVisible();
    
    // Take screenshot
    await page.screenshot({ path: 'test-results/screenshots/talent-hub-page.png', fullPage: true });
    
    expect(errors.filter(e => !e.includes('favicon'))).toHaveLength(0);
  });

  test('Industry Profiles page loads correctly', async ({ page }) => {
    const errors = setupConsoleErrorTracking(page);
    
    await page.goto('/industry');
    
    await page.waitForLoadState('networkidle');
    
    // Check page loads
    await expect(page.locator('main, [role="main"]')).toBeVisible();
    
    // Take screenshot
    await page.screenshot({ path: 'test-results/screenshots/industry-page.png', fullPage: true });
    
    expect(errors.filter(e => !e.includes('favicon'))).toHaveLength(0);
  });

  test('Search page loads correctly', async ({ page }) => {
    const errors = setupConsoleErrorTracking(page);
    
    await page.goto('/search');
    
    await page.waitForLoadState('networkidle');
    
    // Check page loads
    await expect(page.locator('main, [role="main"]')).toBeVisible();
    
    // Test search functionality if available
    const searchInput = page.getByPlaceholder(/search/i).first();
    if (await searchInput.isVisible()) {
      await searchInput.fill('test');
      await page.waitForTimeout(1000);
    }
    
    // Take screenshot
    await page.screenshot({ path: 'test-results/screenshots/search-page.png', fullPage: true });
    
    expect(errors.filter(e => !e.includes('favicon'))).toHaveLength(0);
  });

  test('Explore page loads correctly', async ({ page }) => {
    const errors = setupConsoleErrorTracking(page);
    
    await page.goto('/explore');
    
    await page.waitForLoadState('networkidle');
    
    // Check page loads
    await expect(page.locator('main, [role="main"]')).toBeVisible();
    
    // Take screenshot
    await page.screenshot({ path: 'test-results/screenshots/explore-page.png', fullPage: true });
    
    expect(errors.filter(e => !e.includes('favicon'))).toHaveLength(0);
  });

  test('Awards page loads correctly', async ({ page }) => {
    const errors = setupConsoleErrorTracking(page);
    
    await page.goto('/awards');
    
    await page.waitForLoadState('networkidle');
    
    // Check page loads
    await expect(page.locator('main, [role="main"]')).toBeVisible();
    
    // Take screenshot
    await page.screenshot({ path: 'test-results/screenshots/awards-page.png', fullPage: true });
    
    expect(errors.filter(e => !e.includes('favicon'))).toHaveLength(0);
  });

  test('Festivals page loads correctly', async ({ page }) => {
    const errors = setupConsoleErrorTracking(page);
    
    await page.goto('/festivals');
    
    await page.waitForLoadState('networkidle');
    
    // Check page loads
    await expect(page.locator('main, [role="main"]')).toBeVisible();
    
    // Take screenshot
    await page.screenshot({ path: 'test-results/screenshots/festivals-page.png', fullPage: true });
    
    expect(errors.filter(e => !e.includes('favicon'))).toHaveLength(0);
  });

  test('Help page loads correctly', async ({ page }) => {
    const errors = setupConsoleErrorTracking(page);
    
    await page.goto('/help');
    
    await page.waitForLoadState('networkidle');
    
    // Check page loads
    await expect(page.locator('main, [role="main"]')).toBeVisible();
    
    // Take screenshot
    await page.screenshot({ path: 'test-results/screenshots/help-page.png', fullPage: true });
    
    expect(errors.filter(e => !e.includes('favicon'))).toHaveLength(0);
  });

  test('Mobile responsiveness - Movies page', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    
    await page.goto('/movies');
    await page.waitForLoadState('networkidle');
    
    // Check content is visible on mobile
    await expect(page.locator('main')).toBeVisible();
    
    // Take mobile screenshot
    await page.screenshot({ path: 'test-results/screenshots/movies-page-mobile.png', fullPage: true });
  });

  test('Mobile responsiveness - Home page', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Check content is visible on mobile
    await expect(page.locator('main')).toBeVisible();
    
    // Take mobile screenshot
    await page.screenshot({ path: 'test-results/screenshots/home-page-mobile.png', fullPage: true });
  });

  test('Navigation works correctly', async ({ page }) => {
    await page.goto('/');
    
    // Test navigation to movies
    const moviesLink = page.getByRole('link', { name: /movies/i }).first();
    if (await moviesLink.isVisible()) {
      await moviesLink.click();
      await expect(page).toHaveURL(/\/movies/);
    }
    
    // Test navigation to pulse
    const pulseLink = page.getByRole('link', { name: /pulse/i }).first();
    if (await pulseLink.isVisible()) {
      await pulseLink.click();
      await expect(page).toHaveURL(/\/pulse/);
    }
  });

  test('API endpoints return data', async ({ page }) => {
    // Test movies API
    const moviesResponse = await page.request.get('/api/movies?limit=5');
    expect(moviesResponse.ok()).toBeTruthy();
    const moviesData = await moviesResponse.json();
    expect(moviesData.success).toBeTruthy();
    expect(moviesData.data).toBeDefined();
    expect(Array.isArray(moviesData.data)).toBeTruthy();
    
    // Test test-db API
    const testDbResponse = await page.request.get('/api/test-db');
    expect(testDbResponse.ok()).toBeTruthy();
    const testDbData = await testDbResponse.json();
    expect(testDbData).toBeDefined();
  });
});

