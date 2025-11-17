

# Sqlite TypeScript MCP Example Server

> **Note:** This project is adapted from a previous MCP TypeScript example. It has been modified to use SQLite and may differ in structure or features from the original example. Please review the code and documentation for details on the changes.


This project demonstrates a minimal [Model Context Protocol (MCP)](https://modelcontextprotocol.org/) server implementation in TypeScript, using the official [TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk). It provides a simple API for tool invocation and resource access, and is compatible with the MCP Inspector for testing and exploration.

---


## Features

- **Addition Tool**: Add two numbers via the MCP protocol.
- **Greeting Resource**: Generate a dynamic greeting for any name.
- **Streamable HTTP Transport**: Uses the recommended HTTP transport for MCP.
- **Express.js Integration**: Easily extensible and familiar web server setup.
- **SQLite Integration**: (Modification) This version is designed to demonstrate SQLite usage with MCP (details in `server.ts`).



## Quick Start

```sh
npm install @modelcontextprotocol/sdk express zod@3
# Create and populate the SQLite database:
bash create_products_db.sh
# Start the server:
npx -y tsx server.ts
# (Optional) Launch the MCP Inspector:
npx @modelcontextprotocol/inspector
```

## Getting Started


### 1. Install dependencies

```sh
npm install @modelcontextprotocol/sdk express zod@3
```


### 2. Create and populate the database

```sh
bash create_products_db.sh
```

This will create a `products.db` SQLite database with a `products` table and 100 example items.

### 3. Run the server

```sh
npx -y tsx server.ts
```

The server will start on [http://localhost:3000/mcp](http://localhost:3000/mcp).


### 4. Test with MCP Inspector

You can use the official MCP Inspector to interact with this server:

```sh
npx @modelcontextprotocol/inspector
```

**Inspector Settings:**

- **Transport Type:** Streamable HTTP
- **URL:** http://localhost:3000/mcp
- **Connection Type:** Via Proxy

---


## API Overview



### Tools

- **add**: Adds two numbers.
  - **Input:** `{ "a": number, "b": number }`
  - **Output:** `{ "result": number }`

- **productsByCategory**: Get all products in a given category.
  - **Input:** `{ "category": string }`
  - **Output:** `{ "rows": Product[], "rowCount": number }`

- **productsByPriceRange**: Get all products within a price range.
  - **Input:** `{ "minPrice": number, "maxPrice": number }`
  - **Output:** `{ "rows": Product[], "rowCount": number }`

Where `Product` is:
```json
{
  "id": number,
  "name": string,
  "description": string,
  "category": string,
  "price": number
}
```


### Resources

- **greeting://{name}**: Returns a greeting for the given name.
  - **Example:** `greeting://Alice` → `Hello, Alice!`

---


## SQLite Note

This example is based on a previous MCP TypeScript example, but has been modified to demonstrate SQLite integration. The included `create_products_db.sh` script creates a sample database for use with the new product tools. If you are looking for the original example, see the [TypeScript SDK repository](https://github.com/modelcontextprotocol/typescript-sdk). Review `server.ts` for SQLite-related logic and tool definitions.

---



## Project Structure

- `server.ts` — Main server implementation (includes SQLite logic and product tools)
- `create_products_db.sh` — Script to create and populate the SQLite database
- `products.db` — The generated SQLite database (after running the script)
- `package.json` — Project dependencies
- `README.md` — This documentation

---


## Troubleshooting

- Ensure Node.js 18+ is installed.
- If you see port conflicts, change the port in `server.ts` or set the `PORT` environment variable.
- For MCP Inspector issues, see [MCP Inspector documentation](https://github.com/modelcontextprotocol/inspector).

---

## License

MIT (see [LICENSE](LICENSE) if present)