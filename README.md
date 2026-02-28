# mcp-obsidian

MCP server for Obsidian vault integration, built with TypeScript and stdio transport.

## Prerequisites

- Node.js >= 18
- npm

## Getting Started

```bash
npm install
npm run build
npm start /path/to/your/vault
```

### Development

```bash
npm run dev
```

> Note: `dev` mode auto-restarts the server on file changes, but the vault path is not passed automatically. Adjust the `dev` script in `package.json` if needed.

### Docker

```bash
docker build -t mcp-obsidian .
docker run -i --rm -v /path/to/your/vault:/vault mcp-obsidian /vault
```

## MCP Capabilities

### Tools

| Name | Description |
|------|-------------|
| `create_note` | Create a new `.md` file in the vault (auto-creates directories) |
| `read_vault` | List files, read a note with metadata/links, or search by filename/title/tags/content |
| `update_note` | Replace full content or patch a substring |
| `delete_note` | Delete a file from the vault |

### Resources

| Name | URI | Description |
|------|-----|-------------|
| `vault-info` | `obsidian://vault-info` | Vault overview: path, file count, top-level folders |

### Prompts

| Name | Description |
|------|-------------|
| `obsidian` | Knowledge-graph explorer that searches, follows links, and synthesizes answers |

## Project Structure

```
src/
├── index.ts              # Entry point — parses vault-path, creates McpServer, connects stdio
├── constants/
│   ├── server.ts         # Server name and version from package.json
│   └── vault.ts          # Vault path singleton (initialized from CLI arg)
├── utils/                # Shared utility functions (file IO, frontmatter, links, response, TOON)
├── server/
│   └── register.ts       # Central orchestrator — registers tools, resources, prompts
├── tools/
│   ├── index.ts          # Register all tools
│   ├── create-note.ts
│   ├── read-vault.ts
│   ├── update-note.ts
│   └── delete-note.ts
├── resources/
│   ├── index.ts          # Register all resources
│   └── vault-info.ts
└── prompts/
    ├── index.ts          # Register all prompts
    └── obsidian.ts
```

## MCP Client Configuration

### Cursor / Claude Desktop (local Node.js)

```json
{
  "mcpServers": {
    "mcp-obsidian": {
      "command": "node",
      "args": ["/absolute/path/to/dist/index.js", "/absolute/path/to/vault"]
    }
  }
}
```

### Cursor / Claude Desktop (Docker)

```json
{
  "mcpServers": {
    "mcp-obsidian": {
      "command": "docker",
      "args": [
        "run", "-i", "--rm",
        "-v", "/absolute/path/to/vault:/vault",
        "mcp-obsidian", "/vault"
      ]
    }
  }
}
```

## Scripts

| Script               | Description                           |
| -------------------- | ------------------------------------- |
| `npm run dev`        | Build, watch & restart on changes     |
| `npm run build`      | Bundle to dist/ with tsup (esbuild)   |
| `npm start`          | Run the bundled server                |
| `npm test`           | Run unit tests with Vitest            |
| `npm run test:watch` | Run tests in watch mode               |
| `npm run typecheck`  | Run TypeScript type-checking only     |
| `npm run lint`       | Run ESLint                            |
| `npm run format`     | Format code with Prettier             |

## License

MIT
