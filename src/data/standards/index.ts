import type { StandardConfig } from "@/types/standard";

// Wave 1: Core Mechanical & Materials Testing
import astmD638 from "./wave1/astm-d638.json";
import iso527_2 from "./wave1/iso-527-2.json";
import astmE8 from "./wave1/astm-e8.json";
import iso6892_1 from "./wave1/iso-6892-1.json";
import astmD790 from "./wave1/astm-d790.json";
import iso178 from "./wave1/iso-178.json";
import astmD256 from "./wave1/astm-d256.json";
import iso180 from "./wave1/iso-180.json";
import astmE384 from "./wave1/astm-e384.json";
import iso6507 from "./wave1/iso-6507.json";
import astmD2240 from "./wave1/astm-d2240.json";
import astmD792 from "./wave1/astm-d792.json";
import iso1183 from "./wave1/iso-1183.json";

// Wave 2: Machine Design & Tolerances
import iso286_1 from "./wave2/iso-286-1.json";
import iso281 from "./wave2/iso-281.json";
import iso6336 from "./wave2/iso-6336.json";
import iso898_1 from "./wave2/iso-898-1.json";
import iso965_1 from "./wave2/iso-965-1.json";
import en13906_1 from "./wave2/en-13906-1.json";

// Wave 3: Polymers, Composites & Thermal
import astmD1238 from "./wave3/astm-d1238.json";
import iso1133 from "./wave3/iso-1133.json";
import astmD4065 from "./wave3/astm-d4065.json";
import iso6721 from "./wave3/iso-6721.json";
import astmD3039 from "./wave3/astm-d3039.json";
import astmD3518 from "./wave3/astm-d3518.json";
import astmC177 from "./wave3/astm-c177.json";
import iso8302 from "./wave3/iso-8302.json";

// Wave 4: Fluids, Acoustics & Electrical
import iso5167_1 from "./wave4/iso-5167-1.json";
import iso3744 from "./wave4/iso-3744.json";
import iso20816_1 from "./wave4/iso-20816-1.json";
import astmD257 from "./wave4/astm-d257.json";
import astmF390 from "./wave4/astm-f390.json";

export const ALL_STANDARDS: StandardConfig[] = [
  // Wave 1 (13)
  iso527_2 as StandardConfig,
  astmD638 as StandardConfig,
  astmE8 as StandardConfig,
  iso6892_1 as StandardConfig,
  astmD790 as StandardConfig,
  iso178 as StandardConfig,
  astmD256 as StandardConfig,
  iso180 as StandardConfig,
  astmE384 as StandardConfig,
  iso6507 as StandardConfig,
  astmD2240 as StandardConfig,
  astmD792 as StandardConfig,
  iso1183 as StandardConfig,

  // Wave 2 (6)
  iso286_1 as StandardConfig,
  iso281 as StandardConfig,
  iso6336 as StandardConfig,
  iso898_1 as StandardConfig,
  iso965_1 as StandardConfig,
  en13906_1 as StandardConfig,

  // Wave 3 (8)
  astmD1238 as StandardConfig,
  iso1133 as StandardConfig,
  astmD4065 as StandardConfig,
  iso6721 as StandardConfig,
  astmD3039 as StandardConfig,
  astmD3518 as StandardConfig,
  astmC177 as StandardConfig,
  iso8302 as StandardConfig,

  // Wave 4 (5)
  iso5167_1 as StandardConfig,
  iso3744 as StandardConfig,
  iso20816_1 as StandardConfig,
  astmD257 as StandardConfig,
  astmF390 as StandardConfig,
];

export const STANDARDS_BY_ID: Record<string, StandardConfig> =
  Object.fromEntries(ALL_STANDARDS.map((std) => [std.id, std]));

export function getStandardById(id: string): StandardConfig | undefined {
  return STANDARDS_BY_ID[id];
}
