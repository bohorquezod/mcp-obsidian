import matter from "gray-matter";

export interface ParsedFrontmatter {
  data: Record<string, unknown>;
  content: string;
}

export function parseFrontmatter(raw: string): ParsedFrontmatter {
  const { data, content } = matter(raw);
  return { data: data as Record<string, unknown>, content };
}

export function extractTags(
  content: string,
  frontmatterData: Record<string, unknown>,
): string[] {
  const tags = new Set<string>();

  const fmTags = frontmatterData.tags;
  if (Array.isArray(fmTags)) {
    for (const t of fmTags) {
      if (typeof t === "string") tags.add(t);
    }
  } else if (typeof fmTags === "string") {
    tags.add(fmTags);
  }

  const inlineTagRegex = /(?:^|\s)#([a-zA-Z][\w/-]*)/g;
  let match: RegExpExecArray | null;
  while ((match = inlineTagRegex.exec(content)) !== null) {
    tags.add(match[1]);
  }

  return [...tags];
}

export function extractTitle(
  frontmatterData: Record<string, unknown>,
  content: string,
): string {
  if (typeof frontmatterData.title === "string" && frontmatterData.title) {
    return frontmatterData.title;
  }

  const headingMatch = content.match(/^#\s+(.+)$/m);
  if (headingMatch) {
    return headingMatch[1].trim();
  }

  return "";
}
