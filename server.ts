import { McpServer, ResourceTemplate } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import sqlite3 from 'sqlite3';
import express from 'express';
import { promisify } from 'util';
import { z } from 'zod';

const server = new McpServer({
    name: 'sqlite-explorer',
    version: '1.0.0'
});

// Helper to create DB connection to the existing products.db
const getDb = () => {
    const db = new sqlite3.Database('products.db');
    // Promisify .all to support both (sql) and (sql, params)
    return {
        all: (sql: string, params?: any[]) => new Promise<any[]>((resolve, reject) => {
            if (params) {
                db.all(sql, params, (err, rows) => {
                    if (err) reject(err);
                    else resolve(rows);
                });
            } else {
                db.all(sql, (err, rows) => {
                    if (err) reject(err);
                    else resolve(rows);
                });
            }
        }),
        close: promisify(db.close.bind(db))
    };
};

server.registerResource(
    'schema',
    'schema://main',
    {
        title: 'Database Schema',
        description: 'SQLite database schema',
        mimeType: 'text/plain'
    },
    async uri => {
        const db = getDb();
        try {
            const tables = await db.all("SELECT sql FROM sqlite_master WHERE type='table'");
            return {
                contents: [
                    {
                        uri: uri.href,
                        text: tables.map((t: { sql: string }) => t.sql).join('\n')
                    }
                ]
            };
        } finally {
            await db.close();
        }
    }
);


// Tool: Get products by category
server.registerTool(
    'productsByCategory',
    {
        title: 'Get Products by Category',
        description: 'Retrieve all products in a given category.',
        inputSchema: { category: z.string() },
        outputSchema: {
            rows: z.array(z.object({
                id: z.number(),
                name: z.string(),
                description: z.string(),
                category: z.string(),
                price: z.number()
            })),
            rowCount: z.number()
        }
    },
    async ({ category }) => {
        const db = getDb();
        try {
            const results = await db.all(
                'SELECT id, name, description, category, price FROM products WHERE category = ?',
                [category]
            );
            const output = { rows: results, rowCount: results.length };
            return {
                content: [
                    {
                        type: 'text',
                        text: JSON.stringify(output, null, 2)
                    }
                ],
                structuredContent: output
            };
        } catch (err: unknown) {
            const error = err as Error;
            return {
                content: [
                    {
                        type: 'text',
                        text: `Error: ${error.message}`
                    }
                ],
                isError: true
            };
        } finally {
            await db.close();
        }
    }
);

// Tool: Get products by price range
server.registerTool(
    'productsByPriceRange',
    {
        title: 'Get Products by Price Range',
        description: 'Retrieve all products within a specified price range.',
        inputSchema: {
            minPrice: z.number(),
            maxPrice: z.number()
        },
        outputSchema: {
            rows: z.array(z.object({
                id: z.number(),
                name: z.string(),
                description: z.string(),
                category: z.string(),
                price: z.number()
            })),
            rowCount: z.number()
        }
    },
    async ({ minPrice, maxPrice }) => {
        const db = getDb();
        try {
            const results = await db.all(
                'SELECT id, name, description, category, price FROM products WHERE price BETWEEN ? AND ?',
                [minPrice, maxPrice]
            );
            const output = { rows: results, rowCount: results.length };
            return {
                content: [
                    {
                        type: 'text',
                        text: JSON.stringify(output, null, 2)
                    }
                ],
                structuredContent: output
            };
        } catch (err: unknown) {
            const error = err as Error;
            return {
                content: [
                    {
                        type: 'text',
                        text: `Error: ${error.message}`
                    }
                ],
                isError: true
            };
        } finally {
            await db.close();
        }
    }
);

// Set up Express and HTTP transport
const app = express();
app.use(express.json());

app.post('/mcp', async (req, res) => {
    // Create a new transport for each request to prevent request ID collisions
    const transport = new StreamableHTTPServerTransport({
        sessionIdGenerator: undefined,
        enableJsonResponse: true
    });

    res.on('close', () => {
        transport.close();
    });

    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
});

const port = parseInt(process.env.PORT || '3000');
app.listen(port, () => {
    console.log(`Demo MCP Server running on http://localhost:${port}/mcp`);
}).on('error', error => {
    console.error('Server error:', error);
    process.exit(1);
});