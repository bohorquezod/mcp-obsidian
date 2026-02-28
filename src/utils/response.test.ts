import { describe, it, expect, vi } from "vitest";

vi.mock("@/utils/toon", () => ({
  toToon: (data: unknown) => JSON.stringify(data),
}));

import { successResponse, errorResponse, textResponse } from "./response";

describe("successResponse", () => {
  it("wraps data in MCP text content", () => {
    const res = successResponse({ ok: true });
    expect(res.content).toHaveLength(1);
    expect(res.content[0].type).toBe("text");
    expect(JSON.parse(res.content[0].text)).toEqual({ ok: true });
  });
});

describe("errorResponse", () => {
  it("extracts message from Error instances", () => {
    const res = errorResponse(new Error("boom"));
    expect(res.content[0].text).toBe("boom");
    expect(res.isError).toBe(true);
  });

  it("stringifies non-Error values", () => {
    const res = errorResponse("something went wrong");
    expect(res.content[0].text).toBe("something went wrong");
    expect(res.isError).toBe(true);
  });

  it("handles null/undefined gracefully", () => {
    expect(errorResponse(null).content[0].text).toBe("Unknown error");
    expect(errorResponse(undefined).content[0].text).toBe("Unknown error");
  });
});

describe("textResponse", () => {
  it("wraps plain text in MCP content", () => {
    const res = textResponse("hello");
    expect(res.content[0]).toEqual({ type: "text", text: "hello" });
    expect(res).not.toHaveProperty("isError");
  });
});
