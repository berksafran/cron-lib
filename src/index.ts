import { FIELD_CONFIGS } from "./config";
import { parseCronExpressionIntoFields } from "./utils/parse";
import { resolveFieldValues } from "./utils/resolve";
import { CronFieldKey, type CronSchedule } from "./types";
export type { CronSchedule } from "./types";

/**
 * Parses a cron expression, expands each field, and returns a structured schedule.
 * @param expression Raw cron expression consisting of five fields followed by a command.
 * @throws Error when the expression is malformed or contains invalid values.
 */
export function parseCronExpression(expression: string): CronSchedule {
  const trimmedExpression = expression.trim();

  const { minute, hour, dayOfMonth, month, dayOfWeek, command } =
    parseCronExpressionIntoFields(trimmedExpression);

  return {
    minutes: resolveFieldValues(minute, FIELD_CONFIGS[CronFieldKey.MINUTES]),
    hours: resolveFieldValues(hour, FIELD_CONFIGS[CronFieldKey.HOURS]),
    days_of_month: resolveFieldValues(
      dayOfMonth,
      FIELD_CONFIGS[CronFieldKey.DAYS_OF_MONTH]
    ),
    months: resolveFieldValues(month, FIELD_CONFIGS[CronFieldKey.MONTHS]),
    days_of_week: resolveFieldValues(
      dayOfWeek,
      FIELD_CONFIGS[CronFieldKey.DAYS_OF_WEEK]
    ),
    command,
  };
}
