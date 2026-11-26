import { all, create } from "mathjs";
import type {
  StandardCalculation,
  StandardConfig,
  StandardConstraint,
  UnitFamily,
  UnitSystem,
} from "@/types/standard";

const math = create(all, {
  number: "number",
});

export interface EvaluatedCalculation extends StandardCalculation {
  /** Evaluated value in the standard's canonical (SI/default) unit */
  rawValue: number | null;
  /** Value converted to the currently active UnitSystem ("SI" | "Imperial") */
  displayValue: number | null;
  /** Formatted string respecting precision in the active UnitSystem */
  formattedValue: string;
  /** Active display unit string (e.g. "MPa" in SI, "psi" in Imperial) */
  displayUnit: string;
  /** Optional evaluation error description if formula could not be evaluated */
  error?: string;
}

export interface ConstraintViolation {
  expression: string;
  message: string;
}

export interface StandardEvaluationResult {
  /** Combined scope containing both canonical input values and sequential output values */
  scope: Record<string, number>;
  /** Ordered list of evaluated calculation cards */
  calculations: EvaluatedCalculation[];
  /** Human-readable warning messages for any violated geometric/test rules */
  warnings: string[];
  /** Structured constraint violations */
  violations: ConstraintViolation[];
}

interface UnitPairSpec {
  siUnit: string;
  imperialUnit: string;
  toImperial: (siVal: number) => number;
  toSI: (impVal: number) => number;
  /** Precision offset applied when displaying in Imperial so small converted numbers stay accurate */
  imperialPrecisionDelta?: number;
}

// Exact NIST / ISO 80000 conversion constants
const MM_PER_INCH = 25.4;
const N_PER_LBF = 4.4482216152605;
const MPA_PER_PSI = 0.006894757293168361; // 6894.757293168361 Pa
const KG_PER_LB = 0.45359237;
const J_PER_FT_LBF = 1.3558179483314004;

/**
 * Bidirectional SI <-> Imperial unit conversion rules keyed by canonical unit token.
 * Covers all primary required pairs (mm <-> in, N <-> lbf, MPa <-> psi, kg <-> lb,
 * J <-> ft·lbf, °C <-> °F) as well as derived engineering units used across standards.
 */
const UNIT_CONVERSION_MAP: Record<string, UnitPairSpec> = {
  // Length, Area, Volume, Section Modulus / Second Moment
  mm: {
    siUnit: "mm",
    imperialUnit: "in",
    toImperial: (v) => v / MM_PER_INCH,
    toSI: (v) => v * MM_PER_INCH,
    imperialPrecisionDelta: 2,
  },
  cm: {
    siUnit: "cm",
    imperialUnit: "in",
    toImperial: (v) => v / 2.54,
    toSI: (v) => v * 2.54,
    imperialPrecisionDelta: 2,
  },
  m: {
    siUnit: "m",
    imperialUnit: "ft",
    toImperial: (v) => v / 0.3048,
    toSI: (v) => v * 0.3048,
    imperialPrecisionDelta: 1,
  },
  "μm": {
    siUnit: "μm",
    imperialUnit: "μin",
    toImperial: (v) => v / 0.0254,
    toSI: (v) => v * 0.0254,
    imperialPrecisionDelta: 0,
  },
  um: {
    siUnit: "μm",
    imperialUnit: "μin",
    toImperial: (v) => v / 0.0254,
    toSI: (v) => v * 0.0254,
    imperialPrecisionDelta: 0,
  },
  "mm²": {
    siUnit: "mm²",
    imperialUnit: "in²",
    toImperial: (v) => v / (MM_PER_INCH * MM_PER_INCH),
    toSI: (v) => v * (MM_PER_INCH * MM_PER_INCH),
    imperialPrecisionDelta: 3,
  },
  "mm^2": {
    siUnit: "mm²",
    imperialUnit: "in²",
    toImperial: (v) => v / (MM_PER_INCH * MM_PER_INCH),
    toSI: (v) => v * (MM_PER_INCH * MM_PER_INCH),
    imperialPrecisionDelta: 3,
  },
  "mm³": {
    siUnit: "mm³",
    imperialUnit: "in³",
    toImperial: (v) => v / Math.pow(MM_PER_INCH, 3),
    toSI: (v) => v * Math.pow(MM_PER_INCH, 3),
    imperialPrecisionDelta: 4,
  },
  "mm^3": {
    siUnit: "mm³",
    imperialUnit: "in³",
    toImperial: (v) => v / Math.pow(MM_PER_INCH, 3),
    toSI: (v) => v * Math.pow(MM_PER_INCH, 3),
    imperialPrecisionDelta: 4,
  },
  "mm⁴": {
    siUnit: "mm⁴",
    imperialUnit: "in⁴",
    toImperial: (v) => v / Math.pow(MM_PER_INCH, 4),
    toSI: (v) => v * Math.pow(MM_PER_INCH, 4),
    imperialPrecisionDelta: 4,
  },
  "mm^4": {
    siUnit: "mm⁴",
    imperialUnit: "in⁴",
    toImperial: (v) => v / Math.pow(MM_PER_INCH, 4),
    toSI: (v) => v * Math.pow(MM_PER_INCH, 4),
    imperialPrecisionDelta: 4,
  },

  // Force & Spring Rate
  N: {
    siUnit: "N",
    imperialUnit: "lbf",
    toImperial: (v) => v / N_PER_LBF,
    toSI: (v) => v * N_PER_LBF,
    imperialPrecisionDelta: 1,
  },
  kN: {
    siUnit: "kN",
    imperialUnit: "lbf",
    toImperial: (v) => (v * 1000) / N_PER_LBF,
    toSI: (v) => (v * N_PER_LBF) / 1000,
    imperialPrecisionDelta: 0,
  },
  "N/mm": {
    siUnit: "N/mm",
    imperialUnit: "lbf/in",
    toImperial: (v) => v * (MM_PER_INCH / N_PER_LBF),
    toSI: (v) => v * (N_PER_LBF / MM_PER_INCH),
    imperialPrecisionDelta: 1,
  },

  // Stress & Pressure
  MPa: {
    siUnit: "MPa",
    imperialUnit: "psi",
    toImperial: (v) => v / MPA_PER_PSI,
    toSI: (v) => v * MPA_PER_PSI,
    imperialPrecisionDelta: -1,
  },
  "N/mm²": {
    siUnit: "N/mm²",
    imperialUnit: "psi",
    toImperial: (v) => v / MPA_PER_PSI,
    toSI: (v) => v * MPA_PER_PSI,
    imperialPrecisionDelta: -1,
  },
  GPa: {
    siUnit: "GPa",
    imperialUnit: "psi",
    toImperial: (v) => (v * 1000) / MPA_PER_PSI,
    toSI: (v) => (v * MPA_PER_PSI) / 1000,
    imperialPrecisionDelta: -2,
  },
  kPa: {
    siUnit: "kPa",
    imperialUnit: "psi",
    toImperial: (v) => v / (MPA_PER_PSI * 1000),
    toSI: (v) => v * (MPA_PER_PSI * 1000),
    imperialPrecisionDelta: 2,
  },
  Pa: {
    siUnit: "Pa",
    imperialUnit: "psi",
    toImperial: (v) => v / (MPA_PER_PSI * 1_000_000),
    toSI: (v) => v * (MPA_PER_PSI * 1_000_000),
    imperialPrecisionDelta: 4,
  },
  bar: {
    siUnit: "bar",
    imperialUnit: "psi",
    toImperial: (v) => (v * 0.1) / MPA_PER_PSI,
    toSI: (v) => (v * MPA_PER_PSI) / 0.1,
    imperialPrecisionDelta: 1,
  },

  // Mass
  kg: {
    siUnit: "kg",
    imperialUnit: "lb",
    toImperial: (v) => v / KG_PER_LB,
    toSI: (v) => v * KG_PER_LB,
    imperialPrecisionDelta: 1,
  },
  g: {
    siUnit: "g",
    imperialUnit: "lb",
    toImperial: (v) => v / (KG_PER_LB * 1000),
    toSI: (v) => v * (KG_PER_LB * 1000),
    imperialPrecisionDelta: 3,
  },

  // Density
  "g/cm³": {
    siUnit: "g/cm³",
    imperialUnit: "lb/in³",
    toImperial: (v) => v / 27.67990471020312,
    toSI: (v) => v * 27.67990471020312,
    imperialPrecisionDelta: 2,
  },
  "kg/m³": {
    siUnit: "kg/m³",
    imperialUnit: "lb/ft³",
    toImperial: (v) => v / 16.018463373960142,
    toSI: (v) => v * 16.018463373960142,
    imperialPrecisionDelta: 1,
  },

  // Energy, Torque & Impact Toughness
  J: {
    siUnit: "J",
    imperialUnit: "ft·lbf",
    toImperial: (v) => v / J_PER_FT_LBF,
    toSI: (v) => v * J_PER_FT_LBF,
    imperialPrecisionDelta: 2,
  },
  "N·m": {
    siUnit: "N·m",
    imperialUnit: "ft·lbf",
    toImperial: (v) => v / J_PER_FT_LBF,
    toSI: (v) => v * J_PER_FT_LBF,
    imperialPrecisionDelta: 2,
  },
  "N·mm": {
    siUnit: "N·mm",
    imperialUnit: "in·lbf",
    toImperial: (v) => v / ((J_PER_FT_LBF * 1000) / 12),
    toSI: (v) => v * ((J_PER_FT_LBF * 1000) / 12),
    imperialPrecisionDelta: 2,
  },
  "kJ/m²": {
    siUnit: "kJ/m²",
    imperialUnit: "ft·lbf/in²",
    toImperial: (v) => v / 2.1015220299133705,
    toSI: (v) => v * 2.1015220299133705,
    imperialPrecisionDelta: 2,
  },
  "J/m": {
    siUnit: "J/m",
    imperialUnit: "ft·lbf/in",
    toImperial: (v) => v / 53.378659383126004,
    toSI: (v) => v * 53.378659383126004,
    imperialPrecisionDelta: 2,
  },

  // Temperature
  "°C": {
    siUnit: "°C",
    imperialUnit: "°F",
    toImperial: (v) => (v * 9) / 5 + 32,
    toSI: (v) => ((v - 32) * 5) / 9,
    imperialPrecisionDelta: 0,
  },
  degC: {
    siUnit: "°C",
    imperialUnit: "°F",
    toImperial: (v) => (v * 9) / 5 + 32,
    toSI: (v) => ((v - 32) * 5) / 9,
    imperialPrecisionDelta: 0,
  },

  // Velocity & Flow
  "m/s": {
    siUnit: "m/s",
    imperialUnit: "ft/s",
    toImperial: (v) => v / 0.3048,
    toSI: (v) => v * 0.3048,
    imperialPrecisionDelta: 1,
  },
  "mm/s": {
    siUnit: "mm/s",
    imperialUnit: "in/s",
    toImperial: (v) => v / MM_PER_INCH,
    toSI: (v) => v * MM_PER_INCH,
    imperialPrecisionDelta: 2,
  },
  "mm/min": {
    siUnit: "mm/min",
    imperialUnit: "in/min",
    toImperial: (v) => v / MM_PER_INCH,
    toSI: (v) => v * MM_PER_INCH,
    imperialPrecisionDelta: 2,
  },
  "m³/s": {
    siUnit: "m³/s",
    imperialUnit: "ft³/min",
    toImperial: (v) => v / 0.0004719474432,
    toSI: (v) => v * 0.0004719474432,
    imperialPrecisionDelta: -1,
  },
  "L/min": {
    siUnit: "L/min",
    imperialUnit: "gal/min",
    toImperial: (v) => v / 3.785411784,
    toSI: (v) => v * 3.785411784,
    imperialPrecisionDelta: 2,
  },

  // Power & Flow
  kW: {
    siUnit: "kW",
    imperialUnit: "hp",
    toImperial: (v) => v / 0.7456998715822702,
    toSI: (v) => v * 0.7456998715822702,
    imperialPrecisionDelta: 2,
  },
  "kg/s": {
    siUnit: "kg/s",
    imperialUnit: "lb/s",
    toImperial: (v) => v / KG_PER_LB,
    toSI: (v) => v * KG_PER_LB,
    imperialPrecisionDelta: 1,
  },
  "m³/h": {
    siUnit: "m³/h",
    imperialUnit: "CFM",
    toImperial: (v) => v / 1.6990107955,
    toSI: (v) => v * 1.6990107955,
    imperialPrecisionDelta: 1,
  },
  "m²": {
    siUnit: "m²",
    imperialUnit: "ft²",
    toImperial: (v) => v / 0.09290304,
    toSI: (v) => v * 0.09290304,
    imperialPrecisionDelta: 1,
  },
  "cm²": {
    siUnit: "cm²",
    imperialUnit: "in²",
    toImperial: (v) => v / 6.4516,
    toSI: (v) => v * 6.4516,
    imperialPrecisionDelta: 2,
  },
  "cm³": {
    siUnit: "cm³",
    imperialUnit: "in³",
    toImperial: (v) => v / 16.387064,
    toSI: (v) => v * 16.387064,
    imperialPrecisionDelta: 2,
  },
  "m/s²": {
    siUnit: "m/s²",
    imperialUnit: "ft/s²",
    toImperial: (v) => v / 0.3048,
    toSI: (v) => v * 0.3048,
    imperialPrecisionDelta: 1,
  },
  "W/(m·K)": {
    siUnit: "W/(m·K)",
    imperialUnit: "BTU/(h·ft·°F)",
    toImperial: (v) => v / 1.730734666,
    toSI: (v) => v * 1.730734666,
    imperialPrecisionDelta: 1,
  },
  "m²·K/W": {
    siUnit: "m²·K/W",
    imperialUnit: "ft²·°F·h/BTU",
    toImperial: (v) => v * 5.678263341,
    toSI: (v) => v / 5.678263341,
    imperialPrecisionDelta: 1,
  },
};

const FAMILY_DEFAULT_UNIT: Partial<Record<UnitFamily, string>> = {
  length: "mm",
  force: "N",
  stress: "MPa",
  pressure: "MPa",
  mass: "kg",
  density: "g/cm³",
  energy: "J",
  temperature: "°C",
  velocity: "m/s",
};

function resolveUnitSpec(
  canonicalUnit: string,
  unitFamily?: UnitFamily
): UnitPairSpec | undefined {
  const trimmed = canonicalUnit.trim();
  if (UNIT_CONVERSION_MAP[trimmed]) {
    return UNIT_CONVERSION_MAP[trimmed];
  }
  if (unitFamily && !trimmed && FAMILY_DEFAULT_UNIT[unitFamily]) {
    const fallback = FAMILY_DEFAULT_UNIT[unitFamily]!;
    return UNIT_CONVERSION_MAP[fallback];
  }
  return undefined;
}

/**
 * Direct unit-to-unit converter (e.g. convertBetweenUnits(25.4, "mm", "in") => 1).
 */
export function convertBetweenUnits(
  value: number,
  fromUnit: string,
  toUnit: string
): number {
  if (!Number.isFinite(value) || fromUnit === toUnit) {
    return value;
  }

  for (const spec of Object.values(UNIT_CONVERSION_MAP)) {
    if (spec.siUnit === fromUnit && spec.imperialUnit === toUnit) {
      return spec.toImperial(value);
    }
    if (spec.imperialUnit === fromUnit && spec.siUnit === toUnit) {
      return spec.toSI(value);
    }
  }

  return value;
}

/**
 * Returns the active unit label for a variable or calculation given the global UnitSystem.
 */
export function getDisplayUnit(
  canonicalUnit: string,
  unitSystem: UnitSystem,
  unitFamily?: UnitFamily
): string {
  const spec = resolveUnitSpec(canonicalUnit, unitFamily);
  if (!spec) {
    return canonicalUnit;
  }
  return unitSystem === "Imperial" ? spec.imperialUnit : spec.siUnit;
}

/**
 * Converts a canonical (SI/default) value into the active UnitSystem for display.
 */
export function toDisplayValue(
  canonicalValue: number,
  canonicalUnit: string,
  unitSystem: UnitSystem,
  unitFamily?: UnitFamily
): number {
  if (!Number.isFinite(canonicalValue) || unitSystem === "SI") {
    return canonicalValue;
  }
  const spec = resolveUnitSpec(canonicalUnit, unitFamily);
  if (!spec) {
    return canonicalValue;
  }
  return spec.toImperial(canonicalValue);
}

/**
 * Converts a user-entered value in the active UnitSystem back into the standard's canonical unit.
 */
export function fromDisplayValue(
  displayValue: number,
  canonicalUnit: string,
  unitSystem: UnitSystem,
  unitFamily?: UnitFamily
): number {
  if (!Number.isFinite(displayValue) || unitSystem === "SI") {
    return displayValue;
  }
  const spec = resolveUnitSpec(canonicalUnit, unitFamily);
  if (!spec) {
    return displayValue;
  }
  return spec.toSI(displayValue);
}

/**
 * Formats an input value cleanly for numeric fields without floating-point noise.
 */
export function formatInputNumber(
  canonicalValue: number,
  canonicalUnit: string,
  unitSystem: UnitSystem,
  unitFamily?: UnitFamily
): string {
  const converted = toDisplayValue(
    canonicalValue,
    canonicalUnit,
    unitSystem,
    unitFamily
  );
  if (!Number.isFinite(converted)) {
    return "";
  }
  if (unitSystem === "SI") {
    return Number(converted.toPrecision(10)).toString();
  }
  return Number(converted.toFixed(4)).toString();
}

/**
 * Normalizes JS-style operators into mathjs-compatible operators so both
 * `&&` / `and`, `||` / `or`, and `**` / `^` evaluate cleanly.
 */
export function normalizeMathExpression(expression: string): string {
  return expression
    .replace(/===/g, "==")
    .replace(/!==/g, "!=")
    .replace(/&&/g, " and ")
    .replace(/\|\|/g, " or ")
    .replace(/\*\*/g, "^");
}

/**
 * Safe constraint evaluator: evaluates geometric and test rules against scope
 * and returns violations whenever an invariant evaluates to false (or 0).
 */
export function evaluateConstraints(
  constraints: StandardConstraint[],
  scope: Record<string, number>
): ConstraintViolation[] {
  const violations: ConstraintViolation[] = [];

  for (const constraint of constraints) {
    try {
      const normalized = normalizeMathExpression(constraint.expression);
      const evalScope = { ...scope };
      const result = math.evaluate(normalized, evalScope);

      if (typeof result === "boolean") {
        if (!result) {
          violations.push({
            expression: constraint.expression,
            message: constraint.message,
          });
        }
      } else if (typeof result === "number") {
        if (result === 0) {
          violations.push({
            expression: constraint.expression,
            message: constraint.message,
          });
        }
      }
    } catch {
      // Safely ignore malformed or currently un-evaluatable constraint expressions
      // (e.g., division by zero while user is mid-typing) without crashing the UI.
    }
  }

  return violations;
}

/**
 * Sequential formula, unit conversion, and constraint evaluation engine.
 * Intermediate outputs (e.g. A0) are written immediately into `scope` so downstream
 * formulas (e.g. sigma = F / A0) can reference them directly.
 */
export function evaluateStandard(
  standard: StandardConfig,
  inputValues: Record<string, number>,
  unitSystem: UnitSystem = "SI"
): StandardEvaluationResult {
  const scope: Record<string, number> = {};

  for (const variable of standard.variables) {
    const val = inputValues[variable.symbol];
    scope[variable.symbol] =
      typeof val === "number" && Number.isFinite(val)
        ? val
        : variable.defaultValue;
  }

  const evaluatedCalculations: EvaluatedCalculation[] = [];

  for (const calc of standard.calculations) {
    const displayUnit = getDisplayUnit(calc.unit, unitSystem);
    const spec = resolveUnitSpec(calc.unit);
    const effectivePrecision =
      unitSystem === "Imperial" && spec?.imperialPrecisionDelta
        ? Math.max(0, Math.min(6, calc.precision + spec.imperialPrecisionDelta))
        : calc.precision;

    try {
      const normalizedFormula = normalizeMathExpression(calc.formula);
      const evalScope = { ...scope };
      const rawEval = math.evaluate(normalizedFormula, evalScope);
      const numericVal =
        typeof rawEval === "number"
          ? rawEval
          : typeof rawEval === "object" &&
              rawEval !== null &&
              "toNumber" in rawEval &&
              typeof (rawEval as { toNumber: () => number }).toNumber ===
                "function"
            ? (rawEval as { toNumber: () => number }).toNumber()
            : Number(rawEval);

      if (!Number.isFinite(numericVal)) {
        evaluatedCalculations.push({
          ...calc,
          rawValue: null,
          displayValue: null,
          formattedValue: "—",
          displayUnit,
          error: "Result is undefined or non-finite (check for zero divisor).",
        });
        continue;
      }

      // Feed intermediate result into sequential scope for downstream formulas
      scope[calc.symbol] = numericVal;

      const converted = toDisplayValue(numericVal, calc.unit, unitSystem);
      const absVal = Math.abs(converted);
      const formattedValue =
        absVal > 0 && (absVal >= 1e7 || absVal < 1e-4)
          ? converted.toExponential(Math.max(2, Math.min(4, effectivePrecision)))
          : converted.toLocaleString("en-US", {
              minimumFractionDigits: effectivePrecision,
              maximumFractionDigits: effectivePrecision,
            });

      evaluatedCalculations.push({
        ...calc,
        rawValue: numericVal,
        displayValue: converted,
        formattedValue,
        displayUnit,
      });
    } catch (err) {
      evaluatedCalculations.push({
        ...calc,
        rawValue: null,
        displayValue: null,
        formattedValue: "—",
        displayUnit,
        error: err instanceof Error ? err.message : "Formula evaluation error",
      });
    }
  }

  const violations = evaluateConstraints(standard.constraints, scope);

  return {
    scope,
    calculations: evaluatedCalculations,
    warnings: violations.map((v) => v.message),
    violations,
  };
}
