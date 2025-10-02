import { chromium, Browser, BrowserContext, Page } from '@playwright/test';
import express, { Express, Request, Response } from 'express';
import { Server } from 'http';

interface ErrorResponse {
  error: string;
}

interface SuccessResponse {
  success: true;
}

interface SnapshotResponse {
  snapshot: unknown;
}

class PlaywrightMCPServer {
  private server: Server | null = null;
  private browser?: Browser;
  private context?: BrowserContext;
  private page?: Page;
  private port: number;

  constructor(port = 3000) {
    this.port = port;
  }

  async initialize() {
    try {
      this.browser = await chromium.launch();
      this.context = await this.browser.newContext();
      this.page = await this.context.newPage();
      await this.startServer();
      console.log(`MCP Server started on port ${this.port}`);
    } catch (error) {
      console.error('Failed to initialize MCP Server:', error);
      throw error;
    }
  }

  private async startServer() {
    const app: Express = express();
    app.use(express.json());

    // Register routes for browser actions
    app.post('/browser/navigate', async (req: Request, res: Response<SuccessResponse | ErrorResponse>) => {
      try {
        const url = req.body.url;
        if (!this.page) throw new Error('Browser page not initialized');
        await this.page.goto(url);
        res.json({ success: true });
      } catch (error) {
        res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
      }
    });

    app.post('/browser/click', async (req: Request, res: Response<SuccessResponse | ErrorResponse>) => {
      try {
        const selector = req.body.selector;
        if (!this.page) throw new Error('Browser page not initialized');
        await this.page.click(selector);
        res.json({ success: true });
      } catch (error) {
        res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
      }
    });

    app.post('/browser/type', async (req: Request, res: Response<SuccessResponse | ErrorResponse>) => {
      try {
        const { selector, text } = req.body;
        if (!this.page) throw new Error('Browser page not initialized');
        await this.page.fill(selector, text);
        res.json({ success: true });
      } catch (error) {
        res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
      }
    });

    app.post('/browser/snapshot', async (_req: Request, res: Response<SnapshotResponse | ErrorResponse>) => {
      try {
        if (!this.page) throw new Error('Browser page not initialized');
        const snapshot = await this.page.accessibility.snapshot();
        res.json({ snapshot });
      } catch (error) {
        res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
      }
    });

    this.server = app.listen(this.port);
  }

  async cleanup() {
    if (this.server) {
      this.server.close();
    }
    await this.browser?.close();
  }
}

// Create and start the server
const server = new PlaywrightMCPServer(3000);
server.initialize().catch(console.error);

// Handle shutdown gracefully
process.on('SIGINT', async () => {
  await server.cleanup();
  process.exit(0);
});