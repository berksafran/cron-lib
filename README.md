# cron-lib

TypeScript utility for expanding standard five-field cron expressions into explicit execution schedules alongside their command.

## Features
- Supports wildcards, ranges, comma-separated lists, and step values across all cron fields.
- Accepts standard numeric values (minutes, hours, day of month, month, day of week) without relying on external cron parsers.
- Provides strict validation with descriptive errors for malformed expressions.

### Supported Characters
- `*` - Wildcard (all values in the field range)
- `-` - Range operator (e.g., `1-5` for values 1 through 5)
- `,` - List separator (e.g., `1,3,5` for specific values)
- `/` - Step operator (e.g., `*/15` for every 15 units, `10/5` starting at 10)
- Numeric values within the valid range for each field

### Unsupported Characters
The following special characters found in some cron implementations are **not supported**:
- `?` - "No specific value" (typically used in day fields)
- `L` - Last day of month or week
- `W` - Nearest weekday
- `#` - Nth occurrence (e.g., `5#3` for 3rd Friday of the month)
- Special strings like `@yearly`, `@monthly`, `@weekly`, `@daily`, `@hourly`, `@reboot`

## Usage

Install dependencies and build the package:

```bash
npm install
npm run build
```

Import and use the parser in your project:

```ts
import { parseCronExpression } from "cron-lib";

const schedule = parseCronExpression("*/15 0 1,2,3,15 */2 1-5 /usr/bin/find");

console.log(schedule);
/*
{
  minutes: [0, 15, 30, 45],
  hours: [0],
  days_of_month: [1, 2, 3, 15],
  months: [1, 3, 5, 7, 9, 11],
  days_of_week: [1, 2, 3, 4, 5],
  command: "/usr/bin/find"
}
*/
```

### Field semantics
- Minutes: `0-59`
- Hours: `0-23`
- Day of month: `1-31`
- Month: `1-12`
- Day of week: `0-6` where `0` represents Sunday (value `7` is accepted and normalized to `0`)

## Core Concepts

Key terminology used during cron expression parsing:

### Expression
The complete cron scheduling expression consisting of five fields and a command:
```
*/15 0 1,2,3,15 */2 1-5 /usr/bin/find
```
In this expression:
- `*/15` → minute field
- `0` → hour field
- `1,2,3,15` → day of month field
- `*/2` → month field
- `1-5` → day of week field
- `/usr/bin/find` → command to execute

### Base
The part **before** the `/` (slash) operator in a segment. It specifies the base range or value to which the step will be applied.

**Examples:**
- In `*/15`, base → `*` (entire field range)
- In `10/5`, base → `10` (literal value starting at 10)
- In `5-20/3`, base → `5-20` (range from 5 to 20)
- In `15`, base → `15` (no step, just a value)

### Step
The number **after** the `/` operator. It indicates the interval at which to step through the range determined by the base.

**Examples:**
- `*/15` → Every 15 minutes (0, 15, 30, 45)
- `10/5` → Every 5 units starting from 10 (10, 15, 20, 25, ...)
- `5-20/3` → Every 3 units between 5 and 20 (5, 8, 11, 14, 17, 20)
- `*/2` in month field → Every 2 months (1, 3, 5, 7, 9, 11)

### StepBounds
Determines the **start** and **end** values used when applying the step.

**StepBounds by base type:**

1. **Wildcard (`*`) base:**
   - StepBounds: Field's defined minimum-maximum values
   - Example: `*/10` in minute field → `{start: 0, end: 59}` → result: [0, 10, 20, 30, 40, 50]

2. **Range (`-`) base:**
   - StepBounds: Start and end values of the range
   - Example: `10-30/5` → `{start: 10, end: 30}` → result: [10, 15, 20, 25, 30]

3. **Literal (single number) base:**
   - StepBounds: From the literal value to the field's maximum
   - Example: `20/10` in hour field → `{start: 20, end: 23}` → result: [20]
   - Example: `5/10` in minute field → `{start: 5, end: 59}` → result: [5, 15, 25, 35, 45, 55]

**Detailed Expression Examples:**

```
"*/15 * * * * /usr/bin/cmd"
```
- Minute field: `*/15`
  - base: `*` → stepbounds: `{start: 0, end: 59}`
  - step: `15`
  - Result: [0, 15, 30, 45]

```
"10/5 * * * * /usr/bin/cmd"
```
- Minute field: `10/5`
  - base: `10` → stepbounds: `{start: 10, end: 59}`
  - step: `5`
  - Result: [10, 15, 20, 25, 30, 35, 40, 45, 50, 55]

```
"5-25/4 * * * * /usr/bin/cmd"
```
- Minute field: `5-25/4`
  - base: `5-25` → stepbounds: `{start: 5, end: 25}`
  - step: `4`
  - Result: [5, 9, 13, 17, 21, 25]

```
"0 0 */5 * * /usr/bin/cmd"
```
- Day of month field: `*/5`
  - base: `*` → stepbounds: `{start: 1, end: 31}`
  - step: `5`
  - Result: [1, 6, 11, 16, 21, 26, 31]

## Development
- `npm run build` emits compiled artifacts to `dist/`.
- Unit tests will be added in a follow-up step.

## AI usage
AI assistance was used in this repository for:
- Writing unit tests and test cases
- Generating function documentation and code comments

All AI-generated content was reviewed for correctness and clarity before inclusion.
