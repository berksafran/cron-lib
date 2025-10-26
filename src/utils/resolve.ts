import { FieldConfig } from "../types";
import {
  parseNumericValue,
  parseCommaValue,
  parseSlashValue,
  parseValueBySeparator,
  DASH_SEPARATOR,
  SLASH_SEPARATOR,
} from "./parse";
import { buildRange } from "./helper";
import { parseToPositiveInteger } from "./integer";
import { CronError } from "./error";

/**
 * Resolves a cron field string into its corresponding numeric values.
 * @param fieldValue Cron field string to resolve (e.g., wildcard with step, range, list).
 * @param config Metadata about the field's valid range and behavior.
 * @returns An array of numeric values that the field represents.
 */
export function resolveFieldValues(
  fieldValue: string,
  config: Readonly<FieldConfig>
): number[] {
  const segments = parseCommaValue(fieldValue, config.label);

  // Use a set to avoid duplicates
  const values = new Set<number>();

  for (const rawSegment of segments) {
    const trimmedSegment = rawSegment.trim();

    if (!trimmedSegment) {
      throw new CronError().emptySegment(config.label);
    }

    for (const value of resolveSegment(trimmedSegment, config)) {
      values.add(value);
    }
  }

  // Sort the values to ensure they are in ascending order
  return Array.from(values).sort((left, right) => left - right);
}

/**
 * Resolves an individual cron segment (potentially with steps) into numeric values.
 * Step modifiers support wildcards, ranges, and single literals.
 * @param segment Segment string such as "5", "1-10", "5/10", or wildcard with step.
 * @param config Metadata about the field's valid range and behavior.
 * @returns An array of numeric values that the segment represents.
 */
export function resolveSegment(
  segment: string,
  config: Readonly<FieldConfig>
): number[] {
  const slashSeparatedValues = parseSlashValue(segment, config.label);

  // Validate that there are at most 2 parts (base and optional step)
  if (slashSeparatedValues.length > 2) {
    throw new CronError().tooManySeparators(config.label, SLASH_SEPARATOR);
  }

  const [base, stepPart] = slashSeparatedValues;
  const baseValues = resolveBaseSegment(base, config);

  if (stepPart === "") {
    throw new CronError().invalidStepPositiveIntegerValue(config.label);
  }

  if (!stepPart) {
    return baseValues;
  }

  const step = parseToPositiveInteger(stepPart, config);
  const { start, end } = resolveStepBounds(base, config);

  return buildRange(start, end, step);
}

/**
 * Resolves the base portion of a segment (without step modifiers) into numeric values.
 * @param base Base string such as "*", "5", or "1-10".
 * @param config Metadata about the field's valid range and behavior.
 * @returns An array of numeric values that the base segment represents.
 */
export function resolveBaseSegment(
  base: string,
  config: Readonly<FieldConfig>
): number[] {
  if (base === "*") {
    return buildRange(config.min, config.max);
  }

  if (base.includes(DASH_SEPARATOR)) {
    const rangeParts = parseValueBySeparator(
      base,
      config.label,
      DASH_SEPARATOR
    );

    if (rangeParts.length !== 2) {
      throw new CronError().invalidSeparatorSyntax(config.label, DASH_SEPARATOR);
    }

    const [startToken, endToken] = rangeParts;

    // Check for empty parts (e.g., "-5" or "5-" or leading negative numbers)
    if (startToken.trim() === "" || endToken.trim() === "") {
      throw new CronError().invalidIntegerValue(config.label);
    }

    const start = parseNumericValue(startToken, config);
    const end = parseNumericValue(endToken, config);

    if (end < start) {
      throw new CronError().ascendingOrder(config.label, base);
    }

    return buildRange(start, end);
  }

  return [parseNumericValue(base, config)];
}

/**
 * Determines the inclusive range that a step modifier should traverse.
 * For single literal bases (e.g. "5/10") the range extends from the literal to the field maximum.
 * @param base Base portion of the segment prior to any step modifier.
 * @param config Metadata about the field's valid range and behavior.
 */
export function resolveStepBounds(
  base: string,
  config: Readonly<FieldConfig>
): { start: number; end: number } {
  if (base === "*") {
    return { start: config.min, end: config.max };
  }

  if (base.includes(DASH_SEPARATOR)) {
    const [startToken, endToken] = parseValueBySeparator(
      base,
      config.label,
      DASH_SEPARATOR
    );

    // Check for empty parts (e.g., "-5" or "5-" or leading negative numbers)
    if (startToken.trim() === "" || endToken.trim() === "") {
      throw new CronError().invalidIntegerValue(config.label);
    }

    const start = parseNumericValue(startToken, config);
    const end = parseNumericValue(endToken, config);

    if (end < start) {
      throw new CronError().ascendingOrder(config.label, base);
    }
    return { start, end };
  }

  const start = parseNumericValue(base, config);
  return { start, end: config.max };
}
