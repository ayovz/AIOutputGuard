// ─────────────────────────────────────────────
//  AIOutputGuard — AI Response Quality Validator
//  Author: Ayomal Weerasinghe
//  Tools:  Playwright, TypeScript
//  Target: Public APIs that simulate AI-style
//          structured text/JSON outputs
//  Tests:  Completeness, length boundaries,
//          structure, coherence, quality thresholds
// ─────────────────────────────────────────────

import { test, expect } from '@playwright/test';

// ─────────────────────────────────────────────
//  QUALITY THRESHOLDS
//  These mirror real AI output validation rules
//  used in production prompt engineering workflows
// ─────────────────────────────────────────────

const QUALITY_RULES = {
  title: {
    minLength: 5,
    maxLength: 200,
    mustNotBeEmpty: true,
  },
  body: {
    minLength: 20,
    maxLength: 2000,
    mustNotBeEmpty: true,
  },
  email: {
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  },
  response: {
    minItems: 1,
    maxItems: 200,
  },
};

// ─────────────────────────────────────────────
//  SUITE 1: Response Completeness
//  An AI output must never be empty or null
// ─────────────────────────────────────────────

test.describe('AIOutputGuard — Response Completeness', () => {

  test('response body is not empty', async ({ page }) => {
    const response = await page.request.get(
      'https://jsonplaceholder.typicode.com/posts/1'
    );

    const body = await response.text();

    expect(body, 'AI response must not be empty').not.toBe('');
    expect(body.length, 'Response must have substantial content').toBeGreaterThan(0);

    console.log(`✅ Response length: ${body.length} characters`);
  });

  test('response is valid JSON — not malformed output', async ({ page }) => {
    const response = await page.request.get(
      'https://jsonplaceholder.typicode.com/posts/1'
    );
    const body = await response.text();

    let parsed: any;
    expect(() => {
      parsed = JSON.parse(body);
    }, 'Response must be valid JSON — not truncated or malformed').not.toThrow();

    expect(parsed).toBeTruthy();
    console.log(`✅ Valid JSON with ${Object.keys(parsed).length} fields`);
  });

  test('all required fields are present — no missing output sections', async ({ page }) => {
    const response = await page.request.get(
      'https://jsonplaceholder.typicode.com/posts/1'
    );
    const post = await response.json();

    // Simulate checking AI output has all required sections
    const requiredFields = ['id', 'userId', 'title', 'body'];
    for (const field of requiredFields) {
      expect(post, `Required field '${field}' missing from output`).toHaveProperty(field);
    }

    console.log(`✅ All ${requiredFields.length} required fields present`);
  });

});

// ─────────────────────────────────────────────
//  SUITE 2: Length Boundary Validation
//  AI outputs must meet minimum AND maximum length
//  Too short = incomplete | Too long = hallucination
// ─────────────────────────────────────────────

test.describe('AIOutputGuard — Length Boundary Validation', () => {

  test('title meets minimum length threshold', async ({ page }) => {
    const response = await page.request.get(
      'https://jsonplaceholder.typicode.com/posts/1'
    );
    const post = await response.json();

    expect(
      post.title.length,
      `Title too short (${post.title.length} chars) — minimum is ${QUALITY_RULES.title.minLength}`
    ).toBeGreaterThanOrEqual(QUALITY_RULES.title.minLength);

    console.log(`✅ Title length: ${post.title.length} chars (min: ${QUALITY_RULES.title.minLength})`);
  });

  test('title does not exceed maximum length threshold', async ({ page }) => {
    const response = await page.request.get(
      'https://jsonplaceholder.typicode.com/posts/1'
    );
    const post = await response.json();

    expect(
      post.title.length,
      `Title too long (${post.title.length} chars) — maximum is ${QUALITY_RULES.title.maxLength}`
    ).toBeLessThanOrEqual(QUALITY_RULES.title.maxLength);
  });

  test('body content meets minimum length threshold', async ({ page }) => {
    const response = await page.request.get(
      'https://jsonplaceholder.typicode.com/posts/1'
    );
    const post = await response.json();

    expect(
      post.body.length,
      `Body too short (${post.body.length} chars) — minimum is ${QUALITY_RULES.body.minLength}`
    ).toBeGreaterThanOrEqual(QUALITY_RULES.body.minLength);

    console.log(`✅ Body length: ${post.body.length} chars (min: ${QUALITY_RULES.body.minLength})`);
  });

  test('body content does not exceed maximum length threshold', async ({ page }) => {
    const response = await page.request.get(
      'https://jsonplaceholder.typicode.com/posts/1'
    );
    const post = await response.json();

    expect(
      post.body.length,
      `Body too long — possible hallucination or runaway generation`
    ).toBeLessThanOrEqual(QUALITY_RULES.body.maxLength);
  });

  test('batch output: all items meet length thresholds', async ({ page }) => {
    const response = await page.request.get(
      'https://jsonplaceholder.typicode.com/posts'
    );
    const posts = await response.json();

    let shortTitles = 0;
    let shortBodies = 0;

    for (const post of posts) {
      if (post.title.length < QUALITY_RULES.title.minLength) shortTitles++;
      if (post.body.length < QUALITY_RULES.body.minLength) shortBodies++;
    }

    expect(shortTitles, `${shortTitles} posts have titles below minimum length`).toBe(0);
    expect(shortBodies, `${shortBodies} posts have bodies below minimum length`).toBe(0);

    console.log(`✅ Batch validated: ${posts.length} items all meet length thresholds`);
  });

});

// ─────────────────────────────────────────────
//  SUITE 3: Output Structure Validation
//  AI outputs must have correct data types
//  Wrong types indicate parsing or generation errors
// ─────────────────────────────────────────────

test.describe('AIOutputGuard — Output Structure Validation', () => {

  test('output fields have correct data types', async ({ page }) => {
    const response = await page.request.get(
      'https://jsonplaceholder.typicode.com/posts/1'
    );
    const post = await response.json();

    expect(typeof post.id, 'ID must be number').toBe('number');
    expect(typeof post.title, 'Title must be string').toBe('string');
    expect(typeof post.body, 'Body must be string').toBe('string');
    expect(typeof post.userId, 'UserID must be number').toBe('number');

    console.log(`✅ All field types correct`);
  });

  test('batch output returns correct item count', async ({ page }) => {
    const response = await page.request.get(
      'https://jsonplaceholder.typicode.com/posts'
    );
    const posts = await response.json();

    expect(
      posts.length,
      `Expected between ${QUALITY_RULES.response.minItems} and ${QUALITY_RULES.response.maxItems} items`
    ).toBeGreaterThanOrEqual(QUALITY_RULES.response.minItems);

    expect(
      posts.length,
      `Response has too many items — possible runaway generation`
    ).toBeLessThanOrEqual(QUALITY_RULES.response.maxItems);

    console.log(`✅ Batch count: ${posts.length} items (within bounds)`);
  });

  test('nested objects have correct structure', async ({ page }) => {
    const response = await page.request.get(
      'https://jsonplaceholder.typicode.com/users/1'
    );
    const user = await response.json();

    // Validate nested object structure — like validating AI-generated
    // structured data has correct hierarchy
    expect(user).toHaveProperty('address');
    expect(user).toHaveProperty('address.city');
    expect(user).toHaveProperty('address.geo');
    expect(user).toHaveProperty('address.geo.lat');
    expect(user).toHaveProperty('address.geo.lng');
    expect(user).toHaveProperty('company');

    console.log(`✅ Nested structure validated for user: ${user.name}`);
  });

  test('array output items all have consistent structure', async ({ page }) => {
    const response = await page.request.get(
      'https://jsonplaceholder.typicode.com/posts'
    );
    const posts = await response.json();

    const requiredFields = ['id', 'userId', 'title', 'body'];

    let inconsistentItems = 0;
    for (const post of posts) {
      for (const field of requiredFields) {
        if (!(field in post)) {
          inconsistentItems++;
          console.warn(`⚠️  Post ID ${post.id} missing field: ${field}`);
        }
      }
    }

    expect(
      inconsistentItems,
      `Found ${inconsistentItems} items with inconsistent structure`
    ).toBe(0);

    console.log(`✅ All ${posts.length} items have consistent structure`);
  });

});

// ─────────────────────────────────────────────
//  SUITE 4: Content Quality Checks
//  AI outputs must not contain null, undefined,
//  or placeholder text that indicates failed generation
// ─────────────────────────────────────────────

test.describe('AIOutputGuard — Content Quality Checks', () => {

  test('output does not contain null string values', async ({ page }) => {
    const response = await page.request.get(
      'https://jsonplaceholder.typicode.com/posts/1'
    );
    const post = await response.json();

    const stringFields = ['title', 'body'];
    for (const field of stringFields) {
      expect(
        post[field],
        `Field '${field}' is null — generation failed`
      ).not.toBeNull();
      expect(
        post[field],
        `Field '${field}' is undefined — generation failed`
      ).not.toBeUndefined();
    }
  });

  test('output does not contain placeholder text', async ({ page }) => {
    const response = await page.request.get(
      'https://jsonplaceholder.typicode.com/posts/1'
    );
    const post = await response.json();

    // Common AI failure patterns — placeholder text left in output
    const placeholderPatterns = [
      '[INSERT',
      'TODO:',
      'PLACEHOLDER',
      'undefined',
      'null',
      'N/A',
      '...',
    ];

    for (const pattern of placeholderPatterns) {
      expect(
        post.title.toUpperCase(),
        `Title contains placeholder pattern: '${pattern}'`
      ).not.toContain(pattern);
      expect(
        post.body.toUpperCase(),
        `Body contains placeholder pattern: '${pattern}'`
      ).not.toContain(pattern);
    }

    console.log(`✅ No placeholder patterns detected in output`);
  });

  test('email fields contain valid format — no garbled output', async ({ page }) => {
    const response = await page.request.get(
      'https://jsonplaceholder.typicode.com/users'
    );
    const users = await response.json();

    let invalidEmails = 0;
    for (const user of users) {
      if (!QUALITY_RULES.email.pattern.test(user.email)) {
        invalidEmails++;
        console.warn(`⚠️  Invalid email format: ${user.email}`);
      }
    }

    expect(
      invalidEmails,
      `Found ${invalidEmails} users with invalid email format`
    ).toBe(0);

    console.log(`✅ All ${users.length} email fields are valid format`);
  });

  test('numeric fields are within realistic ranges', async ({ page }) => {
    const response = await page.request.get(
      'https://jsonplaceholder.typicode.com/posts'
    );
    const posts = await response.json();

    for (const post of posts) {
      expect(post.id, `Post ID must be positive`).toBeGreaterThan(0);
      expect(post.userId, `UserId must be positive`).toBeGreaterThan(0);
      expect(post.id, `Post ID must be within expected range`).toBeLessThanOrEqual(100);
      expect(post.userId, `UserId must be within expected range`).toBeLessThanOrEqual(10);
    }

    console.log(`✅ All numeric fields within realistic ranges`);
  });

});

// ─────────────────────────────────────────────
//  SUITE 5: Iteration & Consistency Testing
//  AI outputs should be consistent across
//  multiple requests for the same input
// ─────────────────────────────────────────────

test.describe('AIOutputGuard — Consistency Validation', () => {

  test('same request returns consistent structure across calls', async ({ page }) => {
    const response1 = await page.request.get(
      'https://jsonplaceholder.typicode.com/posts/1'
    );
    const response2 = await page.request.get(
      'https://jsonplaceholder.typicode.com/posts/1'
    );

    const post1 = await response1.json();
    const post2 = await response2.json();

    expect(
      Object.keys(post1).sort(),
      'Response structure inconsistent across calls — possible non-determinism'
    ).toEqual(Object.keys(post2).sort());

    expect(post1.id, 'Response ID inconsistent across calls').toBe(post2.id);
    expect(post1.title, 'Response title inconsistent across calls').toBe(post2.title);

    console.log(`✅ Consistent structure across 2 calls`);
  });

  test('batch output IDs are unique — no duplicate generations', async ({ page }) => {
    const response = await page.request.get(
      'https://jsonplaceholder.typicode.com/posts'
    );
    const posts = await response.json();

    const ids = posts.map((p: any) => p.id);
    const uniqueIds = new Set(ids);

    expect(
      uniqueIds.size,
      `Found ${ids.length - uniqueIds.size} duplicate IDs in batch output`
    ).toBe(ids.length);

    console.log(`✅ All ${ids.length} output IDs are unique`);
  });

  test('sequential outputs show logical progression', async ({ page }) => {
    const response = await page.request.get(
      'https://jsonplaceholder.typicode.com/posts'
    );
    const posts = await response.json();

    // IDs should increment sequentially — no gaps or jumps
    for (let i = 0; i < Math.min(10, posts.length); i++) {
      expect(posts[i].id, `Expected ID ${i + 1} at position ${i}`).toBe(i + 1);
    }

    console.log(`✅ Sequential ID progression validated`);
  });

});

// ─────────────────────────────────────────────
//  SUITE 6: HTTP Response Quality
//  The delivery layer of AI output must also
//  meet quality standards
// ─────────────────────────────────────────────

test.describe('AIOutputGuard — Delivery Quality', () => {

  test('response delivered with HTTP 200 — no delivery failure', async ({ page }) => {
    const response = await page.request.get(
      'https://jsonplaceholder.typicode.com/posts/1'
    );
    expect(response.status()).toBe(200);
  });

  test('response has correct content-type header', async ({ page }) => {
    const response = await page.request.get(
      'https://jsonplaceholder.typicode.com/posts/1'
    );
    const contentType = response.headers()['content-type'];
    expect(
      contentType,
      'Response must be JSON content type'
    ).toContain('application/json');
  });

  test('response delivered within acceptable time — no timeout', async ({ page }) => {
    const start = Date.now();
    const response = await page.request.get(
      'https://jsonplaceholder.typicode.com/posts/1'
    );
    const responseTime = Date.now() - start;

    expect(response.status()).toBe(200);
    expect(
      responseTime,
      `Response took ${responseTime}ms — exceeds 5000ms threshold`
    ).toBeLessThan(5000);

    console.log(`✅ Response time: ${responseTime}ms`);
  });

  test('non-existent resource returns 404 — graceful failure handling', async ({ page }) => {
    const response = await page.request.get(
      'https://jsonplaceholder.typicode.com/posts/99999'
    );
    expect(
      response.status(),
      'Non-existent resource must return 404'
    ).toBe(404);
    console.log(`✅ Graceful 404 on non-existent resource`);
  });

});
