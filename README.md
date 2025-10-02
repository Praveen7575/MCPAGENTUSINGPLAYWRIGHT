# MCPAgentUsingPlaywright

A Playwright project with Model Context Protocol (MCP) server implementation.

## Setup

1. Install dependencies:

```powershell
cd C:\Users\prave\Documents\MCPAgentUsingPlaywright
npm install
npx playwright install
```

## Usage

### Running Tests
```powershell
npm test
```

### Starting the MCP Server
```powershell
npm start
```

The MCP server will start and expose the following functions:
- `browser.navigate`: Navigate to a URL
- `browser.click`: Click on an element
- `browser.type`: Type text into an input field
- `browser.snapshot`: Get accessibility snapshot of the page

Example MCP function calls:
```typescript
// Navigate to a URL
await mcp.invoke('browser.navigate', { url: 'https://example.com' });

// Click an element
await mcp.invoke('browser.click', { selector: '#submit-button' });

// Type text
await mcp.invoke('browser.type', { selector: '#search-input', text: 'search query' });

// Get page snapshot
const result = await mcp.invoke('browser.snapshot', {});
```

## Project Structure

- `src/server.ts`: MCP server implementation with Playwright integration
- `tests/`: Playwright test files
- `playwright.config.ts`: Playwright configuration
