export enum CronFieldKey {
  MINUTES = "minutes",
  HOURS = "hours",
  DAYS_OF_MONTH = "days_of_month",
  MONTHS = "months",
  DAYS_OF_WEEK = "days_of_week",
}

export interface CronSchedule {
  minutes: number[];
  hours: number[];
  days_of_month: number[];
  months: number[];
  days_of_week: number[];
  command: string;
}

export interface CronFieldTokens {
  minute: string;
  hour: string;
  dayOfMonth: string;
  month: string;
  dayOfWeek: string;
  command: string;
}

// export type CronFieldKey = keyof Omit<CronSchedule, "command">;

export interface FieldConfig {
  key: CronFieldKey;
  label: string;
  min: number;
  max: number;
  allowSevenAsZero?: boolean;
}
