import { describe, it, expect } from "vitest";
import { extractInternalLinks, extractExternalLinks } from "./links";

describe("extractInternalLinks", () => {
  it("extracts simple wiki-links", () => {
    const links = extractInternalLinks("See [[Note A]] and [[Note B]]");
    expect(links).toEqual(["Note A", "Note B"]);
  });

  it("extracts link target, ignoring alias", () => {
    const links = extractInternalLinks("Check [[Target|Display Text]]");
    expect(links).toEqual(["Target"]);
  });

  it("extracts link target, ignoring anchor", () => {
    const links = extractInternalLinks("Go to [[Page#section]]");
    expect(links).toEqual(["Page"]);
  });

  it("deduplicates repeated links", () => {
    const links = extractInternalLinks("[[Same]] and [[Same]] again");
    expect(links).toEqual(["Same"]);
  });

  it("returns empty array when no wiki-links exist", () => {
    expect(extractInternalLinks("No links here")).toEqual([]);
  });
});

describe("extractExternalLinks", () => {
  it("extracts markdown external links", () => {
    const links = extractExternalLinks("[Google](https://google.com)");
    expect(links).toEqual([{ text: "Google", url: "https://google.com" }]);
  });

  it("ignores image links (prefixed with !)", () => {
    const links = extractExternalLinks("![alt](image.png)");
    expect(links).toEqual([]);
  });

  it("extracts multiple links", () => {
    const content = "[A](https://a.com) text [B](https://b.com)";
    const links = extractExternalLinks(content);
    expect(links).toHaveLength(2);
    expect(links[0].text).toBe("A");
    expect(links[1].text).toBe("B");
  });

  it("returns empty array when no links exist", () => {
    expect(extractExternalLinks("Plain text")).toEqual([]);
  });
});
