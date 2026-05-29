# Agentic Playwright Test Repair Backend

An AI-powered backend service that automatically repairs failing Playwright tests using LangChain, LangGraph, and AST manipulation.

## Features

- **Accepts Playwright test content** via REST API
- **Executes tests** with Playwright (trace on failure, JSON reporter)
- **Detects failures** and collects artifacts (DOM snapshot, error stack, accessibility info)
- **AI-powered repair** using LangChain with Google Gemini
- **AST-based modifications** using ts-morph for precise code changes
- **Retry logic** with configurable max iterations
- **Token optimization** - sends only relevant DOM fragments, no screenshots

## Tech Stack

- TypeScript
- Express
- LangChain
- LangGraph
- Playwright
- ts-morph

## Installation

```bash
npm install
```

## Configuration

1. Copy `.env.example` to `.env`
2. Set your Google API key:
```bash
GOOGLE_API_KEY=your_key_here
```

## Usage

### Start the server

```bash
npm run dev
```

### API Endpoint

**POST /repair-test**

Request body:
```json
{
  "testContent": "import { test, expect } from '@playwright/test';\n\ntest('example test', async ({ page }) => {\n  await page.goto('https://example.com');\n  await expect(page.getByText('Example Domain')).toBeVisible();\n});"
}
```

Response:
```json
{
  "success": true,
  "originalTest": "...",
  "repairedTest": "...",
  "repairs": ["Replaced getByText with getByRole for button"],
  "iterations": 1
}
```

## Repair Rules

The AI agent follows these rules when repairing tests:

1. Preserve original test intent
2. Make minimum code changes
3. Prefer `getByRole()` over other selectors
4. Prefer `getByLabel()` over text selectors
5. Prefer `getByTestId()` when available
6. Avoid brittle selectors (CSS classes, complex XPath)

## LangGraph Workflow

```
ReceiveInput
→ CreateTempSpec
→ RunPlaywright
→ DetectFailure
→ CollectArtifacts
→ RepairAgent
→ ModifyTest
→ ReRunPlaywright
→ Retry if repair possible
→ Return fixed test
```

## Token Optimization

To minimize costs:
- No screenshots are sent to the AI
- Only relevant DOM fragments are extracted
- Playwright logs are trimmed
- Only failed assertion context is included
- Accessibility snapshots are simplified

## Building

```bash
npm run build
```

## Production

```bash
npm start
```
