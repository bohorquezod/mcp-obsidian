import { toToon } from "@/utils/toon";

export function successResponse(data: unknown) {
  return {
    content: [{ type: "text" as const, text: toToon(data) }],
  };
}

export function errorResponse(error: unknown) {
  const message =
    error instanceof Error ? error.message : String(error ?? "Unknown error");
  return {
    content: [{ type: "text" as const, text: message }],
    isError: true,
  };
}

export function textResponse(text: string) {
  return {
    content: [{ type: "text" as const, text }],
  };
}
