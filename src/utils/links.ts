export function extractInternalLinks(content: string): string[] {
  const links = new Set<string>();
  const wikiLinkRegex = /\[\[([^\]|#]+)[^\]]*\]\]/g;

  let match: RegExpExecArray | null;
  while ((match = wikiLinkRegex.exec(content)) !== null) {
    links.add(match[1].trim());
  }

  return [...links];
}

export interface ExternalLink {
  text: string;
  url: string;
}

export function extractExternalLinks(content: string): ExternalLink[] {
  const links: ExternalLink[] = [];
  const mdLinkRegex = /(?<!!)\[([^\]]+)\]\(([^)]+)\)/g;

  let match: RegExpExecArray | null;
  while ((match = mdLinkRegex.exec(content)) !== null) {
    links.push({ text: match[1], url: match[2] });
  }

  return links;
}
