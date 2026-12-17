const { test, expect } = require('@playwright/test');

const ALL_PAGES = [
  '/index.html',
  '/about.html',
  '/crown-hub.html',
  '/college-database.html',
  '/tools.html',
  '/outcome.html',
  '/learn.html',
  '/board.html',
  '/contact.html',
  '/opportunity-gap.html',
  '/scholarships.html',
];

// ─── Donate button ─────────────────────────────────────────────

for (const url of ALL_PAGES) {
  test(`Donate button visible in nav: ${url}`, async ({ page }) => {
    await page.goto(url);
    const donate = page.locator('.btn-nav-donate');
    await expect(donate).toBeVisible();
    await expect(donate).toContainText('Donate');
  });
}

test('Donate button visible at 375px mobile', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/index.html');
  await expect(page.locator('.btn-nav-donate')).toBeVisible();
});

// ─── Nav structure ─────────────────────────────────────────────

test('Nav shows Partners, not Contact', async ({ page }) => {
  await page.goto('/index.html');
  const partnersLink = page.locator('.nav-links a[href="contact.html"]');
  await expect(partnersLink).toHaveText('Partners');
});

test('Nav shows Resources for learn.html', async ({ page }) => {
  await page.goto('/index.html');
  const resourcesLink = page.locator('.nav-links a[href="learn.html"]');
  await expect(resourcesLink).toHaveText('Resources');
});

test('Nav does not list Opportunity Gap', async ({ page }) => {
  await page.goto('/index.html');
  await expect(page.locator('.nav-links a[href="opportunity-gap.html"]')).toHaveCount(0);
});

test('Nav shows Tools in place of College Database', async ({ page }) => {
  await page.goto('/index.html');
  await expect(page.locator('.nav-links a[href="tools.html"]')).toHaveText('Tools');
  await expect(page.locator('.nav-links a[href="college-database.html"]')).toHaveCount(0);
});

test('tools.html has In/Root and Out/Come doors', async ({ page }) => {
  await page.goto('/tools.html');
  await expect(page.locator('.io-door')).toHaveCount(2);
  await expect(page.locator('#inroot a[href="college-database.html"]')).toBeVisible();
  await expect(page.locator('#outcome a[href="https://outcome.crownroots.org/login"]')).toBeVisible();
});

test('outcome.html welcomes families and points non-students to In/Root', async ({ page }) => {
  await page.goto('/outcome.html');
  await expect(page.locator('h1')).toContainText('Welcome, Crown Roots families');
  await expect(page.locator('.oc-hero a[href="https://outcome.crownroots.org/login"]')).toBeVisible();
  await expect(page.locator('#not-a-student a[href="college-database.html"]')).toBeVisible();
  await expect(page.locator('a[href*="/register"]')).toHaveCount(0);
});

test('tools.html Out/Come door leads to outcome.html', async ({ page }) => {
  await page.goto('/tools.html');
  await expect(page.locator('#outcome a[href="outcome.html"]')).toBeVisible();
});

test('college-database.html opens on Crown Top 10 and toggles to Hidden Value Schools', async ({ page }) => {
  await page.goto('/college-database.html');
  await expect(page.locator('#top10Table tbody tr')).toHaveCount(10);
  await expect(page.locator('#top10Panel')).toBeVisible();
  await expect(page.locator('#hiddenValueSection')).toBeHidden();
  await page.locator('#tabHidden').click();
  await expect(page.locator('#hiddenValueSection')).toBeVisible();
  await expect(page.locator('#top10Panel')).toBeHidden();
  await expect(page.locator('#hvTable')).toBeVisible();
  await page.locator('#tabTop10').click();
  await expect(page.locator('#top10Panel')).toBeVisible();
});

test('Nav does not list Scholarships', async ({ page }) => {
  await page.goto('/index.html');
  await expect(page.locator('.nav-links a[href="scholarships.html"]')).toHaveCount(0);
});

// ─── contact.html Partnership page ────────────────────────────

test('contact.html h1 contains Partner', async ({ page }) => {
  await page.goto('/contact.html');
  await expect(page.locator('h1')).toContainText(/partner/i);
});

test('contact.html has exactly 4 partner tier cards', async ({ page }) => {
  await page.goto('/contact.html');
  await expect(page.locator('.partner-tier')).toHaveCount(4);
});

test('contact.html Campus Visit Sponsor tier is featured', async ({ page }) => {
  await page.goto('/contact.html');
  const featured = page.locator('.partner-tier.featured');
  await expect(featured).toBeVisible();
  await expect(featured).toContainText('Campus Visit Sponsor');
});

test('contact.html inquiry form has partner-type select', async ({ page }) => {
  await page.goto('/contact.html');
  const select = page.locator('select[name="interest"]');
  await expect(select.first()).toBeVisible();
});

test('contact.html has name, email, and message fields', async ({ page }) => {
  await page.goto('/contact.html');
  await expect(page.locator('input[name="name"]').first()).toBeVisible();
  await expect(page.locator('input[name="email"]').first()).toBeVisible();
  await expect(page.locator('textarea[name="message"]').first()).toBeVisible();
});

// ─── about.html ────────────────────────────────────────────────

test('about.html has #opportunity-gap anchor', async ({ page }) => {
  await page.goto('/about.html');
  const section = page.locator('#opportunity-gap');
  await expect(section).toBeAttached();
});

// ─── No broken internal links ──────────────────────────────────

test('All internal .html links return 200', async ({ page, request }) => {
  await page.goto('/index.html');
  const links = await page.locator('a[href$=".html"]:not([href^="http"])').all();
  const checked = new Set();
  for (const link of links) {
    const href = await link.getAttribute('href');
    if (href && !checked.has(href)) {
      checked.add(href);
      const url = `http://localhost:8080/${href.replace(/^\//, '')}`;
      const response = await request.get(url);
      expect(response.status(), `Expected 200 for ${href}`).toBe(200);
    }
  }
});

test('Homepage shows three program tiles that link to each program', async ({ page }) => {
  await page.goto('/index.html');
  const tiles = page.locator('.program-tile');
  await expect(tiles).toHaveCount(3);
  await expect(tiles.nth(0)).toHaveAttribute('href', 'about.html#united');
  await expect(tiles.nth(1)).toHaveAttribute('href', 'tools.html');
  await expect(tiles.nth(2)).toHaveAttribute('href', 'crown-hub.html');
  for (const name of ['The Crown Hub', 'UNITED', 'I/O']) {
    await expect(page.locator('.program-tile h3', { hasText: name })).toBeVisible();
  }
});

test('about.html has a UNITED section the homepage tile can land on', async ({ page }) => {
  await page.goto('/about.html#united');
  await expect(page.locator('#united h3')).toHaveText('UNITED');
});

test('crown-hub.html leads to the scoreboard and all seven schools', async ({ page }) => {
  await page.goto('/crown-hub.html');
  await expect(page.locator('.hero a[href="https://thecrownhub.org"]')).toBeVisible();
  const schools = page.locator('.hub-schools a');
  await expect(schools).toHaveCount(7);
  await expect(schools.last()).toContainText('Notre Dame');
  const broken = await page.locator('.hub-schools img').evaluateAll((imgs) => imgs.filter((i) => !i.naturalWidth).length);
  expect(broken).toBe(0);
});

test('Hub sponsor links open the form with the right topic chosen', async ({ page }) => {
  await page.goto('/crown-hub.html');
  await page.locator('.cta-banner a', { hasText: 'Sponsor the Hub' }).click();
  await expect(page.locator('#interest')).toHaveValue('crown-hub-sponsor');
  await page.goto('/contact.html?interest=not-a-topic');
  await expect(page.locator('#interest')).toHaveValue('campus-visit-sponsor');
  await page.locator('#hub-sponsor .partner-tier-cta').click();
  await expect(page.locator('#interest')).toHaveValue('crown-hub-sponsor');
});

for (const url of ['/crown-hub.html', '/contact.html', '/about.html', '/index.html']) {
  test(`No sideways scroll on a phone: ${url}`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(url);
    const extra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(extra).toBeLessThanOrEqual(1);
  });
}

test('Hidden Value table uses calculator figures', async ({ page }) => {
  await page.goto('/college-database.html#hidden-value');
  const select = page.locator('#bracketSelect');
  await select.selectOption('over110');
  const princeton = page.locator('#hvTable tr', { hasText: 'Princeton University' });
  await expect(princeton.locator('.gap-cell')).toContainText('$0');
  await expect(page.locator('#hvTable .baseline-row .gap-cell')).toContainText('$24,298');
  await select.selectOption('b75to110');
  const rows = page.locator('#hvTable tbody tr');
  await expect(rows).toHaveCount(11);
  const penn = page.locator('#hvTable tr', { hasText: 'Univ. of Pennsylvania' });
  await expect(penn.locator('.gap-cell')).toContainText('$10,832');
  await expect(page.locator('#hvTable')).not.toContainText('NaN');
});
