import { CronFieldTokens, FieldConfig } from "../types";
import { CronError } from "./error";
import { isValidInteger } from "./integer";

const CRON_FIELD_PATTERN = /^(\S+)\s+(\S+)\s+(\S+)\s+(\S+)\s+(\S+)\s+(.+)$/;
export const COMMA_SEPARATOR = ",";
export const SLASH_SEPARATOR = "/";
export const DASH_SEPARATOR = "-";

/**
 * Validates the structural shape of a cron expression and splits it into
 * the five scheduler fields plus the command segment.
 * @param expression Cron expression string with negligible whitespace trimmed.
 */
export function parseCronExpressionIntoFields(
  expression: string
): CronFieldTokens {
  if (!expression || expression.trim() === "") {
    throw new CronError().expressionNotEmpty();
  }

  if (typeof expression !== "string") {
    throw new CronError().expressionString();
  }

  // Check for too many fields (more than 5 fields + command)
  const fields = expression.trim().split(/\s+/);
  if (fields.length > 6) {
    throw new CronError().expressionFields();
  }

  const match = expression.match(CRON_FIELD_PATTERN);

  if (!match) {
    throw new CronError().expressionFields();
  }

  const [, minute, hour, dayOfMonth, month, dayOfWeek, command] = match;

  // Validate that each field contains at least one comma-separated segment
  parseCommaValue(minute, "minute");
  parseCommaValue(hour, "hour");
  parseCommaValue(dayOfMonth, "day of month");
  parseCommaValue(month, "month");
  parseCommaValue(dayOfWeek, "day of week");

  if (!command) {
    throw new CronError().expressionCommand();
  }

  return {
    minute,
    hour,
    dayOfMonth,
    month,
    dayOfWeek,
    command,
  };
}

export function parseValueBySeparator(
  fieldValue: string,
  fieldName: string,
  separator: string
): string[] {
  const splittedValue = fieldValue.split(separator);
  if (!splittedValue.length) {
    throw new CronError().invalidSeparatorSyntax(fieldName, separator);
  }
  return splittedValue;
}

/**
 * Parses a cron field by splitting on commas and validates that it contains at least one segment.
 * @param fieldValue The field value to parse and validate.
 * @param fieldName The name of the field for error messages.
 * @returns Array of comma-separated segments from the field.
 */
export function parseCommaValue(
  fieldValue: string,
  fieldName: string
): string[] {
  return parseValueBySeparator(fieldValue, fieldName, COMMA_SEPARATOR);
}

/**
 * Parses a cron field by splitting on slashes and validates that it contains at least one segment.
 * @param fieldValue The field value to parse and validate.
 * @param fieldName The name of the field for error messages.
 * @returns Array of slash-separated segments from the field.
 */
export function parseSlashValue(
  fieldValue: string,
  fieldName: string
): string[] {
  return parseValueBySeparator(fieldValue, fieldName, SLASH_SEPARATOR);
}

/**
 * Parses a numeric token ensuring it falls within the field's bounds.
 * @param token Token to parse.
 * @param config Metadata about the field's valid range and behavior.
 * @returns The parsed numeric value.
 */
export function parseNumericValue(
  token: string,
  config: Readonly<FieldConfig>
): number {
  // Validate that the token is a valid decimal integer string
  if (!isValidInteger(token)) {
    throw new CronError().invalidIntegerValue(config.label);
  }

  let value = Number(token);

  if (value < config.min || value > config.max) {
    throw new CronError().invalidRange(
      config.label,
      value,
      `${config.min}-${config.max}`
    );
  }
  return value;
}
