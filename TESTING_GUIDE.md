# 🧪 Testing Guide - Siddu Platform

Complete guide for running automated tests on the Siddu Platform.

---

## 📋 Prerequisites

1. **Development server must be running**:
   ```bash
   bun run dev
   ```

2. **Database must be seeded**:
   ```bash
   bun run setup:all
   ```

3. **Playwright must be installed** (already done):
   ```bash
   bun add -D @playwright/test
   bunx playwright install
   ```

---

## 🚀 Quick Start

### Run All Tests (Headless)
```bash
bun run test:e2e
```

This will:
- Start the dev server automatically
- Run all 51 tests across 5 browsers
- Generate screenshots on failure
- Record videos on failure
- Create an HTML report

### View Test Report
```bash
bun run test:e2e:report
```

---

## 🎯 Test Execution Options

### 1. Interactive UI Mode (Recommended for Development)
```bash
bun run test:e2e:ui
```

**Features**:
- Visual test runner
- Watch mode
- Time travel debugging
- Pick and choose tests to run
- See test execution in real-time

### 2. Headed Mode (See Browser)
```bash
bun run test:e2e:headed
```

**Features**:
- See browser window during tests
- Useful for debugging
- Watch tests execute visually

### 3. Debug Mode
```bash
bun run test:e2e:debug
```

**Features**:
- Pause execution
- Step through tests
- Inspect elements
- Console access

### 4. Run Specific Test File
```bash
# Run only authentication tests
bunx playwright test tests/auth.spec.ts

# Run only page tests
bunx playwright test tests/pages.spec.ts

# Run only CRUD tests
bunx playwright test tests/crud.spec.ts

# Run only error tests
bunx playwright test tests/errors.spec.ts
```

### 5. Run Specific Test
```bash
# Run a specific test by name
bunx playwright test -g "should successfully register a new user"
```

### 6. Run on Specific Browser
```bash
# Run on Chrome only
bunx playwright test --project=chromium

# Run on Firefox only
bunx playwright test --project=firefox

# Run on Safari only
bunx playwright test --project=webkit

# Run on Mobile Chrome
bunx playwright test --project="Mobile Chrome"
```

---

## 📊 Test Suites Overview

### 1. Authentication Tests (`tests/auth.spec.ts`)
**11 Tests** covering:
- Signup page display
- Password validation
- Password confirmation
- User registration
- Login page display
- Invalid credentials
- Complete auth flow
- Session persistence
- Logout
- Protected route redirect
- Auth page redirect when logged in

**Run**:
```bash
bunx playwright test tests/auth.spec.ts
```

### 2. Page Functionality Tests (`tests/pages.spec.ts`)
**15 Tests** covering:
- Home page
- Movies page (with filters)
- Reviews page
- Pulse/Social page
- Talent Hub page
- Industry Profiles page
- Search page
- Explore page
- Awards page
- Festivals page
- Help page
- Mobile responsiveness
- Navigation
- API endpoints

**Run**:
```bash
bunx playwright test tests/pages.spec.ts
```

### 3. CRUD Operations Tests (`tests/crud.spec.ts`)
**10 Tests** covering:
- Add to watchlist
- Remove from watchlist
- Create pulse post
- Update profile
- Like post
- Comment on post
- Change settings
- Search movies
- Filter movies
- Navigate to details

**Run**:
```bash
bunx playwright test tests/crud.spec.ts
```

### 4. Error Handling Tests (`tests/errors.spec.ts`)
**15 Tests** covering:
- 404 errors
- Invalid credentials
- Empty forms
- Network errors
- Email validation
- API errors
- Slow network
- Unauthorized access
- Invalid IDs
- Duplicate usernames
- Session expiration
- Malformed responses
- Missing fields
- Browser navigation
- Rapid clicking

**Run**:
```bash
bunx playwright test tests/errors.spec.ts
```

---

## 📸 Test Artifacts

### Screenshots
- Location: `test-results/screenshots/`
- Captured: On failure + specific tests
- Format: PNG
- Full page screenshots available

### Videos
- Location: `test-results/`
- Captured: On failure
- Format: WebM
- Shows entire test execution

### HTML Report
- Location: `playwright-report/`
- View: `bun run test:e2e:report`
- Features:
  - Test results summary
  - Failure details
  - Screenshots
  - Videos
  - Traces

### Traces
- Location: `test-results/`
- Captured: On first retry
- View: `bunx playwright show-trace <trace-file>`
- Features:
  - Timeline of actions
  - Network requests
  - Console logs
  - Screenshots at each step

---

## 🔍 Debugging Failed Tests

### 1. Check HTML Report
```bash
bun run test:e2e:report
```

### 2. Run in Debug Mode
```bash
bunx playwright test --debug tests/auth.spec.ts
```

### 3. Run in Headed Mode
```bash
bunx playwright test --headed tests/auth.spec.ts
```

### 4. View Trace
```bash
bunx playwright show-trace test-results/<trace-file>.zip
```

### 5. Check Screenshots
```bash
open test-results/screenshots/
```

### 6. Check Videos
```bash
open test-results/
```

---

## ⚙️ Configuration

### Playwright Config (`playwright.config.ts`)

**Key Settings**:
- **Test Directory**: `./tests`
- **Base URL**: `http://localhost:3000`
- **Timeout**: 30 seconds per test
- **Retries**: 2 (in CI), 0 (locally)
- **Workers**: Parallel execution
- **Browsers**: Chrome, Firefox, Safari, Mobile Chrome, Mobile Safari

**Modify**:
```typescript
// Change timeout
timeout: 60000, // 60 seconds

// Change retries
retries: 1,

// Change workers
workers: 4,
```

---

## 📝 Writing New Tests

### Basic Test Structure
```typescript
import { test, expect } from '@playwright/test';

test('my test', async ({ page }) => {
  // Navigate
  await page.goto('/my-page');
  
  // Interact
  await page.getByRole('button', { name: /click me/i }).click();
  
  // Assert
  await expect(page.getByText(/success/i)).toBeVisible();
});
```

### Best Practices
1. **Use semantic selectors**: `getByRole`, `getByLabel`, `getByText`
2. **Wait for elements**: `toBeVisible()`, `waitForLoadState()`
3. **Use timeouts**: `{ timeout: 5000 }`
4. **Take screenshots**: `await page.screenshot()`
5. **Check console errors**: Track console messages
6. **Test mobile**: Use viewport settings
7. **Clean up**: Use `beforeEach` and `afterEach`

---

## 🎯 Test Checklist

Before running tests, ensure:
- [ ] Dev server is running (`bun run dev`)
- [ ] Database is seeded (`bun run setup:all`)
- [ ] Environment variables are set (`.env.local`)
- [ ] Supabase is accessible
- [ ] No other tests are running

---

## 📊 Expected Results

### All Tests Passing ✅
```
Running 51 tests using 5 workers

  ✓ tests/auth.spec.ts (11 tests)
  ✓ tests/pages.spec.ts (15 tests)
  ✓ tests/crud.spec.ts (10 tests)
  ✓ tests/errors.spec.ts (15 tests)

  51 passed (5m 30s)
```

### Some Tests Failing ⚠️
- Check HTML report for details
- Review screenshots and videos
- Run failing tests in debug mode
- Fix issues and re-run

---

## 🚨 Common Issues

### Issue: "Dev server not running"
**Solution**:
```bash
bun run dev
```

### Issue: "Database not seeded"
**Solution**:
```bash
bun run setup:all
```

### Issue: "Timeout errors"
**Solution**: Increase timeout in `playwright.config.ts`

### Issue: "Browser not installed"
**Solution**:
```bash
bunx playwright install
```

### Issue: "Port 3000 already in use"
**Solution**: Kill existing process or change port

---

## 📈 CI/CD Integration

### GitHub Actions Example
```yaml
name: E2E Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: oven-sh/setup-bun@v1
      - run: bun install
      - run: bunx playwright install --with-deps
      - run: bun run test:e2e
      - uses: actions/upload-artifact@v3
        if: always()
        with:
          name: playwright-report
          path: playwright-report/
```

---

## 🎉 Success Criteria

Tests are considered successful when:
- ✅ All 51 tests pass
- ✅ No console errors (except expected ones)
- ✅ All pages load correctly
- ✅ All features work as expected
- ✅ Mobile responsiveness verified
- ✅ Error handling works correctly
- ✅ Authentication flow complete
- ✅ CRUD operations functional

---

## 📚 Resources

- **Playwright Docs**: https://playwright.dev
- **Best Practices**: https://playwright.dev/docs/best-practices
- **API Reference**: https://playwright.dev/docs/api/class-test
- **Debugging Guide**: https://playwright.dev/docs/debug

---

**Happy Testing!** 🚀

