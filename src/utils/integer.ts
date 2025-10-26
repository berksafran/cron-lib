import { FieldConfig } from "../types";
import { CronError } from "./error";

/**
 * Converts a string to a positive integer.
 * @param value String to convert to a positive integer.
 * @param config Metadata about the field to supply meaningful errors.
 * @returns The parsed positive integer.
 */

export function parseToPositiveInteger(
  value: string,
  config: Readonly<FieldConfig>
): number {
  if (!isValidInteger(value)) {
    throw new CronError().invalidStepPositiveIntegerValue(config.label);
  }

  const intValue = Number(value);
  if (intValue <= 0) {
    throw new CronError().invalidStepPositiveIntegerValue(config.label);  
  }
  return intValue;
}

/**
 * Validates that a string is a valid decimal integer.
 * Rejects empty strings, hexadecimal notation (0x...), scientific notation (1e2),
 * floating point numbers, and other non-decimal formats.
 * @param token String to validate.
 * @returns True if the string is a valid decimal integer.
 */
export function isValidInteger(value: string): boolean {
  // Check for empty or whitespace-only token
  if (!value || value.trim() === "") {
    return false;
  }

  // Reject hexadecimal notation (0x...), scientific notation (1e2), and other non-decimal formats
  // Only allow optional minus sign followed by digits
  return /^-?\d+$/.test(value.trim());
}
