import { z } from "zod";

// Search and status filter, read from the URL (?q=...&status=...)
// so a filtered list can be bookmarked or shared.
export type DeviceFilters = {
  q: string;
  status: "issued" | "in_stock" | null;
};

const filtersSchema = z.object({
  q: z
    .string()
    .catch("")
    .transform((v) =>
      v
        // Keep letters, digits and common serial-number punctuation only:
        // the value goes into a PostgREST filter string.
        .replace(/[^\p{L}\p{N}\s\-./]/gu, "")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 100),
    ),
  status: z.enum(["issued", "in_stock"]).nullable().catch(null),
});

type RawParams = Record<string, string | string[] | undefined>;

export function parseFilters(params: RawParams): DeviceFilters {
  const first = (v: string | string[] | undefined) =>
    Array.isArray(v) ? v[0] : v;
  return filtersSchema.parse({
    q: first(params.q) ?? "",
    status: first(params.status) ?? null,
  });
}

export function hasFilters(f: DeviceFilters) {
  return f.q !== "" || f.status !== null;
}
