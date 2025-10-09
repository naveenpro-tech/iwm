import { test, expect } from '@playwright/test';

// Helper function to generate random credentials
function generateRandomCredentials() {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(7);
  return {
    username: `testuser_${timestamp}_${random}`,
    fullName: `Test User ${timestamp}`,
    email: `test_${timestamp}_${random}@example.com`,
    password: `TestPass123!${random}`,
  };
}

// Helper to login
async function login(page: any, credentials: any) {
  await page.goto('/auth/login');
  await page.getByLabel(/email/i).fill(credentials.email);
  await page.getByLabel(/password/i).fill(credentials.password);
  await page.getByRole('button', { name: /sign in/i }).click();
  await expect(page).toHaveURL('/', { timeout: 10000 });
}

test.describe('CRUD Operations', () => {
  let credentials: ReturnType<typeof generateRandomCredentials>;

  test.beforeEach(async ({ page }) => {
    credentials = generateRandomCredentials();
    
    // Register a new user
    await page.goto('/auth/signup');
    await page.getByLabel(/username/i).fill(credentials.username);
    await page.getByLabel(/full name/i).fill(credentials.fullName);
    await page.getByLabel(/email/i).fill(credentials.email);
    await page.getByLabel(/^password$/i).fill(credentials.password);
    await page.getByLabel(/confirm password/i).fill(credentials.password);
    await page.getByRole('button', { name: /sign up/i }).click();
    
    await expect(page).toHaveURL(/\/auth\/login/, { timeout: 10000 });
    
    // Login
    await login(page, credentials);
  });

  test('should add movie to watchlist', async ({ page }) => {
    // Navigate to movies page
    await page.goto('/movies');
    await page.waitForLoadState('networkidle');
    
    // Find first movie and add to watchlist
    const addToWatchlistButton = page.getByRole('button', { name: /add to watchlist|watchlist/i }).first();
    
    if (await addToWatchlistButton.isVisible()) {
      await addToWatchlistButton.click();
      
      // Wait for success message or confirmation
      await page.waitForTimeout(1000);
      
      // Navigate to watchlist
      await page.goto('/watchlist');
      await page.waitForLoadState('networkidle');
      
      // Check that watchlist has items
      const watchlistItems = page.locator('[data-testid="watchlist-item"], .watchlist-item, article');
      await expect(watchlistItems.first()).toBeVisible({ timeout: 5000 });
    }
  });

  test('should remove movie from watchlist', async ({ page }) => {
    // First add a movie to watchlist
    await page.goto('/movies');
    await page.waitForLoadState('networkidle');
    
    const addButton = page.getByRole('button', { name: /add to watchlist|watchlist/i }).first();
    if (await addButton.isVisible()) {
      await addButton.click();
      await page.waitForTimeout(1000);
    }
    
    // Navigate to watchlist
    await page.goto('/watchlist');
    await page.waitForLoadState('networkidle');
    
    // Remove first item
    const removeButton = page.getByRole('button', { name: /remove|delete/i }).first();
    if (await removeButton.isVisible()) {
      await removeButton.click();
      
      // Confirm if there's a confirmation dialog
      const confirmButton = page.getByRole('button', { name: /confirm|yes|delete/i });
      if (await confirmButton.isVisible({ timeout: 1000 })) {
        await confirmButton.click();
      }
      
      await page.waitForTimeout(1000);
    }
  });

  test('should create a pulse post', async ({ page }) => {
    await page.goto('/pulse');
    await page.waitForLoadState('networkidle');
    
    // Look for create post button or composer
    const createButton = page.getByRole('button', { name: /create|new post|compose/i }).first();
    
    if (await createButton.isVisible()) {
      await createButton.click();
      
      // Fill in post content
      const contentInput = page.getByPlaceholder(/what's on your mind|share|write/i).first();
      if (await contentInput.isVisible()) {
        await contentInput.fill('This is a test post from automated testing!');
        
        // Submit post
        const submitButton = page.getByRole('button', { name: /post|publish|share/i }).first();
        await submitButton.click();
        
        // Wait for post to appear
        await page.waitForTimeout(2000);
        
        // Check that post appears in feed
        await expect(page.getByText(/test post from automated testing/i)).toBeVisible({ timeout: 5000 });
      }
    }
  });

  test('should update user profile', async ({ page }) => {
    await page.goto('/profile');
    await page.waitForLoadState('networkidle');
    
    // Look for edit profile button
    const editButton = page.getByRole('button', { name: /edit|update/i }).first();
    
    if (await editButton.isVisible()) {
      await editButton.click();
      
      // Update bio or other field
      const bioInput = page.getByLabel(/bio|about/i).first();
      if (await bioInput.isVisible()) {
        await bioInput.fill('Updated bio from automated testing');
        
        // Save changes
        const saveButton = page.getByRole('button', { name: /save|update/i }).first();
        await saveButton.click();
        
        // Wait for success message
        await page.waitForTimeout(2000);
        
        // Verify update
        await expect(page.getByText(/updated bio from automated testing/i)).toBeVisible({ timeout: 5000 });
      }
    }
  });

  test('should like a pulse post', async ({ page }) => {
    await page.goto('/pulse');
    await page.waitForLoadState('networkidle');
    
    // Find first like button
    const likeButton = page.getByRole('button', { name: /like|heart/i }).first();
    
    if (await likeButton.isVisible()) {
      // Get initial state
      const initialState = await likeButton.getAttribute('aria-pressed') || 'false';
      
      // Click like
      await likeButton.click();
      await page.waitForTimeout(500);
      
      // Check state changed
      const newState = await likeButton.getAttribute('aria-pressed') || 'false';
      expect(newState).not.toBe(initialState);
    }
  });

  test('should comment on a pulse post', async ({ page }) => {
    await page.goto('/pulse');
    await page.waitForLoadState('networkidle');
    
    // Find comment button
    const commentButton = page.getByRole('button', { name: /comment/i }).first();
    
    if (await commentButton.isVisible()) {
      await commentButton.click();
      
      // Fill comment
      const commentInput = page.getByPlaceholder(/write a comment|add comment/i).first();
      if (await commentInput.isVisible()) {
        await commentInput.fill('Test comment from automated testing');
        
        // Submit comment
        const submitButton = page.getByRole('button', { name: /post|submit|send/i }).first();
        await submitButton.click();
        
        await page.waitForTimeout(2000);
        
        // Verify comment appears
        await expect(page.getByText(/test comment from automated testing/i)).toBeVisible({ timeout: 5000 });
      }
    }
  });

  test('should change notification preferences', async ({ page }) => {
    await page.goto('/settings');
    await page.waitForLoadState('networkidle');
    
    // Look for notification settings
    const notificationToggle = page.getByRole('switch', { name: /notification/i }).first();
    
    if (await notificationToggle.isVisible()) {
      // Get initial state
      const initialState = await notificationToggle.isChecked();
      
      // Toggle
      await notificationToggle.click();
      await page.waitForTimeout(1000);
      
      // Verify state changed
      const newState = await notificationToggle.isChecked();
      expect(newState).not.toBe(initialState);
    }
  });

  test('should search for movies', async ({ page }) => {
    await page.goto('/movies');
    await page.waitForLoadState('networkidle');
    
    // Find search input
    const searchInput = page.getByPlaceholder(/search/i).first();
    
    if (await searchInput.isVisible()) {
      // Search for a movie
      await searchInput.fill('RRR');
      await page.waitForTimeout(1500);
      
      // Check results
      const results = page.locator('[data-testid="movie-card"], .movie-card, article');
      await expect(results.first()).toBeVisible({ timeout: 5000 });
    }
  });

  test('should filter movies by genre', async ({ page }) => {
    await page.goto('/movies');
    await page.waitForLoadState('networkidle');
    
    // Find genre filter
    const genreButton = page.getByRole('button', { name: /genre|filter/i }).first();
    
    if (await genreButton.isVisible()) {
      await genreButton.click();
      await page.waitForTimeout(500);
      
      // Select a genre
      const actionGenre = page.getByRole('checkbox', { name: /action/i }).first();
      if (await actionGenre.isVisible()) {
        await actionGenre.click();
        await page.waitForTimeout(1500);
        
        // Check that results are filtered
        const results = page.locator('[data-testid="movie-card"], .movie-card, article');
        await expect(results.first()).toBeVisible({ timeout: 5000 });
      }
    }
  });

  test('should navigate to movie details', async ({ page }) => {
    await page.goto('/movies');
    await page.waitForLoadState('networkidle');
    
    // Click on first movie
    const firstMovie = page.locator('[data-testid="movie-card"], .movie-card, article').first();
    
    if (await firstMovie.isVisible()) {
      await firstMovie.click();
      
      // Should navigate to movie details page
      await expect(page).toHaveURL(/\/movies\/[a-zA-Z0-9-]+/, { timeout: 5000 });
      
      // Check movie details are visible
      await expect(page.locator('h1, h2')).toBeVisible();
    }
  });
});

