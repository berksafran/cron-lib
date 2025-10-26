import { describe, expect, it } from "vitest";
import { parseCronExpression } from "../src";
import { parseCronExpressionIntoFields } from "../src/utils/parse";
import { FIELD_CONFIGS } from "../src/config";
import { CronFieldKey, CronSchedule } from "../src/types";
import testCases from "./test-cases.json";
import { CronError } from "../src/utils/error";

describe("parseCronExpression test cases", () => {
  interface CronTestCase {
    value: string;
    status: "success" | "error";
    expect: CronSchedule | string;
  }

  it("accepts the value seven in the day-of-week field and normalizes to zero", () => {
    const schedule = parseCronExpression("0 0 * * 0,7 /run");

    expect(schedule.days_of_week).toEqual([0]);
  });

  it("handles literal base with step modifiers", () => {
    const schedule = parseCronExpression("5/20 * * * * /cmd");

    expect(schedule.minutes).toEqual([5, 25, 45]);
  });

  it("throws descriptive errors for invalid ranges", () => {
    expect(() => parseCronExpression("0 0 5-1 * * /cmd")).toThrow(
      'Range "5-1" in day of month field must have an ascending order.'
    );
  });

  it("throws when a field contains an empty segment", () => {
    expect(() => parseCronExpression("0 0 1,,5 * * /cmd")).toThrow(
      'Empty segment detected in day of month field.'
    );
  });

  it.each(testCases as CronTestCase[])(
    "handles expression: $value",
    async (testCase) => {
      try {
        const result = parseCronExpression(testCase.value);
        expect(testCase.status).toBe("success");
        expect(result).toEqual(testCase.expect);
      } catch (error) {
        expect(error).toBeInstanceOf(Error);
        expect(testCase.status).toBe("error");
        expect((error as Error).message).toBe(testCase.expect as string);
      }
    }
  );
});

describe("parseCronExpressionIntoFields", () => {
  it("returns individual fields and command for a valid expression", () => {
    const tokens = parseCronExpressionIntoFields("*/5 0 1 1 * /bin/run");

    expect(tokens).toEqual({
      minute: "*/5",
      hour: "0",
      dayOfMonth: "1",
      month: "1",
      dayOfWeek: "*",
      command: "/bin/run",
    });
  });

  it("throws error when the expression is empty", () => {
    expect(() => parseCronExpressionIntoFields("")).toThrow(
      "Cron expression must be a non-empty string."
    );
  });

  it("throws error when command segment is missing", () => {
    expect(() => parseCronExpressionIntoFields("*/5 0 1 1 *")).toThrow(
      "Cron expression must contain five fields followed by a command."
    );
  });
});

describe("FIELD_CONFIGS immutability", () => {
  it("freezes the exported configuration object and its nested field configs", () => {
    expect(Object.isFrozen(FIELD_CONFIGS)).toBe(true);

    for (const config of Object.values(FIELD_CONFIGS)) {
      expect(Object.isFrozen(config)).toBe(true);
    }
  });

  it("retains canonical keys matching the CronFieldKey enum", () => {
    const keys = Object.keys(FIELD_CONFIGS);

    expect(keys.sort()).toEqual(
      [
        CronFieldKey.MINUTES,
        CronFieldKey.HOURS,
        CronFieldKey.DAYS_OF_MONTH,
        CronFieldKey.MONTHS,
        CronFieldKey.DAYS_OF_WEEK,
      ].sort()
    );
  });
});
