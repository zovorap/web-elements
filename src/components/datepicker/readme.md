# zwe-datepicker



<!-- Auto Generated Below -->


## Overview

A field for a date, or for a first and a last day. People type it in the order of their language, or choose it from
a calendar. It takes part in a surrounding form like the browser's own fields.

## Properties

| Property                  | Attribute                     | Description                                                                                                                                                                                                                             | Type                                                                           | Default            |
| ------------------------- | ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | ------------------ |
| `calendarLabel`           | `calendar-label`              | What screen readers announce for the button that opens the calendar, and for the calendar.                                                                                                                                              | `string`                                                                       | `'Choose a date'`  |
| `clearLabel`              | `clear-label`                 | What screen readers announce for the clear button.                                                                                                                                                                                      | `string`                                                                       | `'Clear'`          |
| `disabledDates`           | `disabled-dates`              | Dates that people can't choose, as `yyyy-mm-dd` with spaces in between. From code, it can also be a list, or a function that gets a date and returns whether it is disabled. A range can go over them, but not start or end there.      | `((date: string) => boolean) \| string \| string[] \| undefined`               | `undefined`        |
| `errorMessages`           | --                            | Your own texts for errors, by type, such as `required`.                                                                                                                                                                                 | `Partial<Record<FormErrorType, string>> & Record<string, string> \| undefined` | `undefined`        |
| `errors`                  | `errors`                      | Errors to show below the field, for example from a server: a text, or a list from code.                                                                                                                                                 | `FormError[] \| string \| undefined`                                           | `undefined`        |
| `firstDayOfWeek`          | `first-day-of-week`           | The day that weeks start with, from 1 for Monday to 7 for Sunday. By default what is usual in the region.                                                                                                                               | `number \| undefined`                                                          | `undefined`        |
| `hasClearButton`          | `has-clear-button`            | Shows a button that empties the field while there is something in it.                                                                                                                                                                   | `boolean`                                                                      | `false`            |
| `hasTodayButton`          | `has-today-button`            | Shows a button in the calendar that chooses today.                                                                                                                                                                                      | `boolean`                                                                      | `false`            |
| `isDisabled`              | `is-disabled`                 | Stops people from changing it, and leaves it out of the form.                                                                                                                                                                           | `boolean`                                                                      | `false`            |
| `isRange`                 | `is-range`                    | Asks for a first and a last day instead of a single date.                                                                                                                                                                               | `boolean`                                                                      | `false`            |
| `isReadonly`              | `is-readonly`                 | Stops people from changing it, but they can still select the text, and the form sends it.                                                                                                                                               | `boolean`                                                                      | `false`            |
| `isRequired`              | `is-required`                 | Whether the form can only be sent when there is a date in the field.                                                                                                                                                                    | `boolean`                                                                      | `false`            |
| `label`                   | `label`                       | Label text.                                                                                                                                                                                                                             | `string`                                                                       | `''`               |
| `locale`                  | `locale`                      | The language that decides the order of the day, the month and the year, and the names in the calendar, such as `nl` or `en-CA`. By default the `lang` of the page. If that has no region, the region comes from the browser.            | `string \| undefined`                                                          | `undefined`        |
| `max`                     | `max`                         | The last date that people can choose, as `yyyy-mm-dd`.                                                                                                                                                                                  | `string \| undefined`                                                          | `undefined`        |
| `min`                     | `min`                         | The first date that people can choose, as `yyyy-mm-dd`.                                                                                                                                                                                 | `string \| undefined`                                                          | `undefined`        |
| `monthLabel`              | `month-label`                 | What screen readers announce after the month in the calendar, which is a button.                                                                                                                                                        | `string`                                                                       | `'choose a month'` |
| `name`                    | `name`                        | Name of the field in the form.                                                                                                                                                                                                          | `string \| undefined`                                                          | `undefined`        |
| `nextLabel`               | `next-label`                  | What screen readers announce for the arrow forward in the calendar.                                                                                                                                                                     | `string`                                                                       | `'Next'`           |
| `placeholder`             | `placeholder`                 | The hint in the empty field. By default the order to type in, such as `mm/dd/yyyy`.                                                                                                                                                     | `string \| undefined`                                                          | `undefined`        |
| `previousLabel`           | `previous-label`              | What screen readers announce for the arrow back in the calendar.                                                                                                                                                                        | `string`                                                                       | `'Previous'`       |
| `shouldStayClosedOnFocus` | `should-stay-closed-on-focus` | Keeps the calendar closed when people click in the field or go there with the Tab key. The button with the calendar and the arrow down key still open it. On touch screens only the button does, because the keyboard also opens there. | `boolean`                                                                      | `false`            |
| `todayLabel`              | `today-label`                 | The text of the button that chooses today.                                                                                                                                                                                              | `string`                                                                       | `'Today'`          |
| `tooltip`                 | `tooltip`                     | Explains the field on a question mark icon next to the label. Only use it for something that needs an explanation. It is a text or simple HTML, or from code an object with that as `content` and your own `icon`.                      | `string \| undefined \| { content: string; icon?: string \| undefined; }`      | `undefined`        |
| `value`                   | `value`                       | The date as `yyyy-mm-dd`, such as `2026-12-31`, in every language. With `is-range`, two dates with a slash in between: `2026-12-24/2026-12-31`. Empty while there is no date, or one that doesn't exist.                                | `string`                                                                       | `''`               |
| `variant`                 | `variant`                     | The look of the field: a border on all sides, only a line below it, or a light background without a border. By default `outlined`, or what the app chose with `formService`.                                                            | `"filled" \| "outlined" \| "underlined" \| undefined`                          | `undefined`        |
| `yearLabel`               | `year-label`                  | What screen readers announce after the year in the calendar, which is a button.                                                                                                                                                         | `string`                                                                       | `'choose a year'`  |


## Events

| Event       | Description                                                                                                                                               | Type                              |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| `zweChange` | Fires when a person has changed the date and then leaves the field or presses Enter, chooses one in the calendar, or clears the field. It doesn't bubble. | `CustomEvent<{ value: string; }>` |
| `zweInput`  | Fires after every change that a person makes to the value, not after a change from code. It doesn't bubble.                                               | `CustomEvent<{ value: string; }>` |


## Slots

| Slot | Description                                        |
| ---- | -------------------------------------------------- |
|      | Rich label content. Replaces the `label` property. |


## Shadow Parts

| Part        | Description                              |
| ----------- | ---------------------------------------- |
| `"box"`     | The box around the text and the buttons. |
| `"clear"`   | The button that empties the field.       |
| `"control"` | The browser's own input inside the box.  |
| `"errors"`  | The errors below the field.              |
| `"label"`   | The label above the field.               |
| `"popup"`   | The box around the calendar.             |
| `"toggle"`  | The button that opens the calendar.      |


## CSS Custom Properties

| Name                                   | Description                                                                                                   |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `--zwe-datepicker-active-border-color` | Color of the border while the field is hovered or has the focus. Only with the focus in the `filled` variant. |
| `--zwe-datepicker-background`          | Background of the field. The `filled` variant has a light one by default.                                     |
| `--zwe-datepicker-border-color`        | Color of the border. The `filled` variant has none.                                                           |


## Dependencies

### Depends on

- [zwe-icon](../icon)
- [zwe-calendar](../calendar)

### Graph
```mermaid
graph TD;
  zwe-datepicker --> zwe-icon
  zwe-datepicker --> zwe-calendar
  zwe-calendar --> zwe-icon
  style zwe-datepicker fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------


