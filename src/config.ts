import { CronFieldKey, type FieldConfig } from "./types";

const fieldConfigs: Record<CronFieldKey, FieldConfig> = {
  [CronFieldKey.MINUTES]: {
    key: CronFieldKey.MINUTES,
    label: "minute",
    min: 0,
    max: 59,
  },
  [CronFieldKey.HOURS]: {
    key: CronFieldKey.HOURS,
    label: "hour",
    min: 0,
    max: 23,
  },
  [CronFieldKey.DAYS_OF_MONTH]: {
    key: CronFieldKey.DAYS_OF_MONTH,
    label: "day of month",
    min: 1,
    max: 31,
  },
  [CronFieldKey.MONTHS]: {
    key: CronFieldKey.MONTHS,
    label: "month",
    min: 1,
    max: 12,
  },
  [CronFieldKey.DAYS_OF_WEEK]: {
    key: CronFieldKey.DAYS_OF_WEEK,
    label: "day of week",
    min: 0,
    max: 6,
    allowSevenAsZero: true,
  },
};

// Deep freeze the field configs
for (const key of Object.keys(fieldConfigs) as CronFieldKey[]) {
  Object.freeze(fieldConfigs[key]);
}

export const FIELD_CONFIGS: Readonly<
  Record<CronFieldKey, Readonly<FieldConfig>>
> = Object.freeze(fieldConfigs);
