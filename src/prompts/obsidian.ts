import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

export function registerObsidianPrompt(server: McpServer): void {
  server.registerPrompt(
    "obsidian",
    {
      description:
        "Explore the Obsidian vault knowledge graph to gather deep context on a topic. Searches for relevant notes, follows internal links recursively, and accumulates expertise before answering.",
      argsSchema: {
        query: z
          .string()
          .describe("Your question or what you need help with"),
        depth: z
          .string()
          .optional()
          .describe(
            "Maximum depth of internal links to follow (default: 3)",
          ),
      },
    },
    async ({ query, depth }) => {
      const maxDepth = parseInt(depth ?? "3", 10) || 3;

      return {
        messages: [
          {
            role: "user" as const,
            content: {
              type: "text" as const,
              text: `You are a knowledge explorer for an Obsidian vault. Your goal is to gather comprehensive context from the vault to become an expert on the topic before answering.

## User Query

${query}

## Exploration Instructions

Follow these steps carefully:

1. **Extract key topics** from the query above. Identify the main subjects, technologies, or concepts mentioned.

2. **Search for relevant notes** using the \`read_vault\` tool:
   - For each key topic, call \`read_vault\` with \`action: "search"\` and \`by: "title"\`.
   - If no results are found for a topic, retry with \`by: "content"\`.

3. **Read each found note** using \`read_vault\` with \`action: "read"\`. The response includes:
   - \`content\`: the full markdown text
   - \`title\`: the note title
   - \`tags\`: associated tags
   - \`internalLinks\`: wiki-links to other notes in the vault
   - \`externalLinks\`: outbound URLs

4. **Follow internal links recursively** up to ${maxDepth} levels deep:
   - For each \`internalLinks\` entry, read that note too.
   - Then follow *its* internal links, and so on, up to the depth limit.

5. **Deduplicate**: Keep a mental list of note paths you have already read. Before reading any note, check if you have already read it. Never re-read a note you have already seen. This is critical to avoid wasted calls.

6. **Synthesize and answer**: Once you have gathered all available context from the vault, use that accumulated knowledge to answer the original query as a domain expert. Reference specific notes when relevant.

## Important

- Always start by searching, never guess note paths.
- If a linked note does not exist (read returns an error), skip it and continue.
- Prioritize breadth at each level before going deeper.
- The vault responses use TOON format (similar to YAML). Parse them naturally.`,
            },
          },
        ],
      };
    },
  );
}
