import type { StandardConfig } from "@/types/standard";
import iso527_2Json from "./iso-527-2.json";

export const ALL_STANDARDS: StandardConfig[] = [
  iso527_2Json as StandardConfig,
];

export const STANDARDS_BY_ID: Record<string, StandardConfig> = Object.fromEntries(
  ALL_STANDARDS.map((std) => [std.id, std])
);

export function getStandardById(id: string): StandardConfig | undefined {
  return STANDARDS_BY_ID[id];
}
