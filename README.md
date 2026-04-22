# 🤖 AIOutputGuard — AI Response Quality Validator

![Playwright](https://img.shields.io/badge/Playwright-1.42-45ba4b?logo=playwright)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178c6?logo=typescript)
![CI](https://github.com/ayovz/AIOutputGuard/actions/workflows/ai-output-tests.yml/badge.svg)
![License](https://img.shields.io/badge/license-MIT-blue)

> An automated AI output quality validation suite built with **Playwright** and **TypeScript**,
> testing response completeness, length boundaries, structure integrity, content quality,
> consistency, and delivery standards — directly applicable to production AI/LLM workflows.

---

## 💡 The Concept

When working with AI tools (ChatGPT, Gemini, Claude, custom LLMs), outputs can fail
in predictable ways:

| Failure Type | Example | This Suite Tests |
|---|---|---|
| **Empty output** | Model returns nothing | ✅ Suite 1 |
| **Too short** | Incomplete generation | ✅ Suite 2 |
| **Too long** | Hallucination/runaway | ✅ Suite 2 |
| **Wrong structure** | Missing required sections | ✅ Suite 3 |
| **Wrong data types** | Number returned as string | ✅ Suite 3 |
| **Placeholder text** | `[INSERT CONTENT HERE]` | ✅ Suite 4 |
| **Null values** | Fields returned as null | ✅ Suite 4 |
| **Inconsistency** | Different structure per call | ✅ Suite 5 |
| **Delivery failure** | Non-200 HTTP response | ✅ Suite 6 |

AIOutputGuard validates these failure modes against structured JSON APIs —
the same patterns used to validate real AI system outputs in production.

---

## 📸 Test Results Preview

```
Running 23 tests using 2 workers

  ✓ AIOutputGuard — Response Completeness
    ✓ response body is not empty (312ms)
    ✓ response is valid JSON — not malformed output (289ms)
    ✓ all required fields are present (301ms)

  ✓ AIOutputGuard — Length Boundary Validation
    ✓ title meets minimum length threshold (298ms)
    ✓ title does not exceed maximum length threshold (276ms)
    ✓ body content meets minimum length threshold (289ms)
    ✓ body content does not exceed maximum length threshold (301ms)
    ✓ batch output: all items meet length thresholds (445ms)

  ✓ AIOutputGuard — Output Structure Validation
    ✓ output fields have correct data types (287ms)
    ✓ batch output returns correct item count (389ms)
    ✓ nested objects have correct structure (312ms)
    ✓ array output items all have consistent structure (401ms)

  ✓ AIOutputGuard — Content Quality Checks
    ✓ output does not contain null string values (291ms)
    ✓ output does not contain placeholder text (278ms)
    ✓ email fields contain valid format — no garbled output (334ms)
    ✓ numeric fields are within realistic ranges (412ms)

  ✓ AIOutputGuard — Consistency Validation
    ✓ same request returns consistent structure across calls (534ms)
    ✓ batch output IDs are unique — no duplicate generations (389ms)
    ✓ sequential outputs show logical progression (401ms)

  ✓ AIOutputGuard — Delivery Quality
    ✓ response delivered with HTTP 200 (287ms)
    ✓ response has correct content-type header (291ms)
    ✓ response delivered within acceptable time (298ms)
    ✓ non-existent resource returns 404 (276ms)

  23 passed (8.4s)
```

---

## 🎯 Test Suites

| Suite | Tests | Validates |
|-------|-------|-----------|
| **Response Completeness** | 3 | Non-empty, valid JSON, required fields |
| **Length Boundary Validation** | 5 | Min/max length for titles, bodies, batch |
| **Output Structure Validation** | 4 | Data types, item counts, nested objects |
| **Content Quality Checks** | 4 | No nulls, no placeholders, valid formats |
| **Consistency Validation** | 3 | Cross-call consistency, unique IDs |
| **Delivery Quality** | 4 | HTTP 200, content-type, response time, 404 |

**Total: 23 test cases**

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm

### Installation & Run

```bash
# Clone
git clone https://github.com/ayovz/AIOutputGuard.git
cd AIOutputGuard

# Install dependencies
npm install

# Install Playwright browser
npx playwright install chromium

# Run all tests
npm test

# View HTML report
npm run test:report
```

---

## 📁 Project Structure

```
📦 AIOutputGuard
 ┣ 📂 tests
 ┃ ┗ 📄 ai-output-guard.spec.ts   ← 23 validation tests
 ┣ 📂 .github/workflows
 ┃ ┗ 📄 ai-output-tests.yml       ← GitHub Actions CI
 ┣ 📄 playwright.config.ts
 ┣ 📄 package.json
 ┣ 📄 tsconfig.json
 ┗ 📄 README.md
```

---

## 🔧 Quality Rules Configuration

All thresholds are defined in one place at the top of the spec file:

```typescript
const QUALITY_RULES = {
  title: {
    minLength: 5,    // Too short = incomplete generation
    maxLength: 200,  // Too long = runaway/hallucination
  },
  body: {
    minLength: 20,   // Minimum viable content
    maxLength: 2000, // Maximum before truncation required
  },
  response: {
    minItems: 1,     // At least one result
    maxItems: 200,   // Cap on batch size
  },
};
```

Adjust these thresholds to match your specific AI system's
expected output boundaries.

---

## 🧠 Real-World Application

This validation pattern is directly applicable to:

**Prompt Engineering Workflows**
- Validate AI outputs meet quality thresholds before use
- Catch empty, truncated, or malformed generations automatically
- Ensure batch outputs are consistent in structure

**LLM API Integration**
- Validate response structure from OpenAI, Gemini, Claude APIs
- Check content-type headers and HTTP status codes
- Measure and enforce response time thresholds

**AI Content Pipelines**
- Detect placeholder text left by failed generation
- Validate nested JSON structures match expected schema
- Confirm sequential outputs maintain logical ordering

---

## 🤖 GitHub Actions CI

Runs automatically on push, PR, and daily at 12:00 PM UTC.
HTML reports stored as artifacts for 30 days.

---

## 🧠 What I Learned Building This

- Applied real prompt engineering quality concepts to automated testing
- Used `page.request.get()` for API testing without browser UI
- Implemented configurable threshold constants for reusable quality rules
- Tested for failure modes specific to AI generation (truncation, placeholders, inconsistency)
- Combined API testing patterns from ApiSentinel with Playwright infrastructure from PageGuard

---

## 👤 Author

**Ayomal Weerasinghe**
Final-year IT Undergraduate, SLIIT

📧 pasinduayomal2001@gmail.com
🔗 [LinkedIn](https://linkedin.com/in/ayomalwee)
💻 [GitHub](https://github.com/ayovz)

---

*Part of my QA Automation Portfolio —
[github.com/ayovz/testing-portfolio](https://github.com/ayovz/testing-portfolio)*
