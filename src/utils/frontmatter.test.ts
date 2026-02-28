import { describe, it, expect } from "vitest";
import { parseFrontmatter, extractTags, extractTitle } from "./frontmatter";

describe("parseFrontmatter", () => {
  it("extracts YAML data and body content", () => {
    const raw = `---\ntitle: Hello\ntags:\n  - a\n  - b\n---\n# Heading\nBody text`;
    const { data, content } = parseFrontmatter(raw);

    expect(data.title).toBe("Hello");
    expect(data.tags).toEqual(["a", "b"]);
    expect(content).toContain("Body text");
  });

  it("returns empty data when no frontmatter is present", () => {
    const { data, content } = parseFrontmatter("Just plain text");
    expect(data).toEqual({});
    expect(content).toBe("Just plain text");
  });
});

describe("extractTags", () => {
  it("extracts tags from frontmatter array", () => {
    const tags = extractTags("", { tags: ["foo", "bar"] });
    expect(tags).toEqual(["foo", "bar"]);
  });

  it("extracts a single string tag from frontmatter", () => {
    const tags = extractTags("", { tags: "solo" });
    expect(tags).toEqual(["solo"]);
  });

  it("extracts inline #tags from content", () => {
    const tags = extractTags("Some text #idea and #project/sub", {});
    expect(tags).toContain("idea");
    expect(tags).toContain("project/sub");
  });

  it("deduplicates tags across frontmatter and content", () => {
    const tags = extractTags("Content #dup", { tags: ["dup"] });
    expect(tags).toEqual(["dup"]);
  });

  it("ignores non-tag hash usage (e.g. headings, anchors)", () => {
    const tags = extractTags("# Heading\nNo tags here", {});
    expect(tags).not.toContain("Heading");
  });
});

describe("extractTitle", () => {
  it("prefers frontmatter title over heading", () => {
    const title = extractTitle({ title: "FM Title" }, "# Heading Title");
    expect(title).toBe("FM Title");
  });

  it("falls back to first H1 heading", () => {
    const title = extractTitle({}, "# My Note\nSome content");
    expect(title).toBe("My Note");
  });

  it("returns empty string when no title source exists", () => {
    const title = extractTitle({}, "No heading here");
    expect(title).toBe("");
  });
});
