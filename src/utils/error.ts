export class CronError extends Error {
  constructor() {
    super();
    this.name = "CronError";
  }

  expressionNotEmpty() {
    return new Error("Cron expression must be a non-empty string.");
  }
  expressionString() {
    return new Error("Cron expression must be a string.");
  }
  expressionFields() {
    return new Error(
      "Cron expression must contain five fields followed by a command."
    );
  }
  expressionCommand() {
    return new Error("Cron expression must include a command to execute.");
  }
  invalidSeparatorSyntax(fieldName: string, separator: string) {
    return new Error(`Invalid ${separator} syntax in ${fieldName} field.`);
  }
  invalidIntegerValue(fieldName: string) {
    return new Error(`Invalid ${fieldName} value. Must be an integer.`);
  }
  invalidStepPositiveIntegerValue(fieldName: string) {
    return new Error(
      `Invalid step value in ${fieldName} field. Must be a positive integer.`
    );
  }
  invalidRange(fieldName: string, value: number, range: string) {
    return new Error(
      `Value ${value} is outside the permitted range for ${fieldName} (${range}).`
    );
  }
  emptySegment(fieldName: string) {
    return new Error(`Empty segment detected in ${fieldName} field.`);
  }
  tooManySeparators(fieldName: string, separator: string) {
    return new Error(
      `Invalid syntax in ${fieldName} field. Too many "${separator}" separators.`
    );
  }
  ascendingOrder(fieldName: string, range: string) {
    return new Error(
      `Range "${range}" in ${fieldName} field must have an ascending order.`
    );
  }
}
