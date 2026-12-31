# zwe-calendar



<!-- Auto Generated Below -->


## Overview

A month where people choose a day, or a first and a last day. For a field in a form, use `zwe-datepicker`, which
opens this calendar.

A click on the month or the year shows all months or years to choose from.

## Properties

| Property         | Attribute           | Description                                                                                                                                                                                                                      | Type                                                             | Default            |
| ---------------- | ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- | ------------------ |
| `disabledDates`  | `disabled-dates`    | Days that people can't choose, as `yyyy-mm-dd` with spaces in between. From code, it can also be a list, or a function that gets a day and returns whether it is disabled. A range can go over them, but not start or end there. | `((date: string) => boolean) \| string \| string[] \| undefined` | `undefined`        |
| `firstDayOfWeek` | `first-day-of-week` | The day that weeks start with, from 1 for Monday to 7 for Sunday. By default what is usual in the region.                                                                                                                        | `number \| undefined`                                            | `undefined`        |
| `hasTodayButton` | `has-today-button`  | Shows a button that chooses today.                                                                                                                                                                                               | `boolean`                                                        | `false`            |
| `isRange`        | `is-range`          | Lets people choose a first and a last day instead of a single one.                                                                                                                                                               | `boolean`                                                        | `false`            |
| `label`          | `label`             | What screen readers call the calendar.                                                                                                                                                                                           | `string`                                                         | `'Calendar'`       |
| `locale`         | `locale`            | The language of the names, such as `nl` or `en-CA`. By default the `lang` of the page. If that has no region, the region comes from the browser.                                                                                 | `string \| undefined`                                            | `undefined`        |
| `max`            | `max`               | The last day that people can choose, as `yyyy-mm-dd`.                                                                                                                                                                            | `string \| undefined`                                            | `undefined`        |
| `min`            | `min`               | The first day that people can choose, as `yyyy-mm-dd`.                                                                                                                                                                           | `string \| undefined`                                            | `undefined`        |
| `monthLabel`     | `month-label`       | What screen readers announce after the month, which is a button.                                                                                                                                                                 | `string`                                                         | `'choose a month'` |
| `nextLabel`      | `next-label`        | What screen readers announce for the arrow forward.                                                                                                                                                                              | `string`                                                         | `'Next'`           |
| `previousLabel`  | `previous-label`    | What screen readers announce for the arrow back.                                                                                                                                                                                 | `string`                                                         | `'Previous'`       |
| `todayLabel`     | `today-label`       | The text of the button that chooses today.                                                                                                                                                                                       | `string`                                                         | `'Today'`          |
| `value`          | `value`             | The chosen day as `yyyy-mm-dd`, such as `2026-12-31`, in every language. With `is-range`, two days with a slash in between: `2026-12-24/2026-12-31`. Empty if nothing is chosen.                                                 | `string`                                                         | `''`               |
| `variant`        | `variant`           | With `small`, the text and the days are smaller. On touch screens, the days keep their size, to tap them easily.                                                                                                                 | `"default" \| "small"`                                           | `'default'`        |
| `yearLabel`      | `year-label`        | What screen readers announce after the year, which is a button.                                                                                                                                                                  | `string`                                                         | `'choose a year'`  |


## Events

| Event       | Description                                                                           | Type                              |
| ----------- | ------------------------------------------------------------------------------------- | --------------------------------- |
| `zweChange` | Fires after a person chooses another day, or both days of a range. It doesn't bubble. | `CustomEvent<{ value: string; }>` |


## Shadow Parts

| Part         | Description                                       |
| ------------ | ------------------------------------------------- |
| `"day"`      | A day, a month or a year in the grid.             |
| `"grid"`     | The days, months or years.                        |
| `"header"`   | The line with the month, the year and the arrows. |
| `"month"`    | The button with the month.                        |
| `"next"`     | The button with the arrow forward.                |
| `"previous"` | The button with the arrow back.                   |
| `"today"`    | The button that chooses today.                    |
| `"year"`     | The button with the year.                         |


## CSS Custom Properties

| Name                          | Description                                                                                              |
| ----------------------------- | -------------------------------------------------------------------------------------------------------- |
| `--zwe-calendar-active-color` | Color of the chosen days, of the edge of today and of the focus.                                         |
| `--zwe-calendar-day-size`     | Width and height of a day, `2.5rem` by default. In the `small` variant `2rem`, but not on touch screens. |
| `--zwe-calendar-mark-color`   | Text color of the chosen days.                                                                           |


## Dependencies

### Used by

 - [zwe-datepicker](../datepicker)

### Depends on

- [zwe-icon](../icon)

### Graph
```mermaid
graph TD;
  zwe-calendar --> zwe-icon
  zwe-datepicker --> zwe-calendar
  style zwe-calendar fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------


