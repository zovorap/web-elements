# zwe-select



<!-- Auto Generated Below -->


## Overview

A field where people choose one option from a menu. It takes part in a surrounding form like the browser's own select.
Put `option` and `optgroup` tags inside, like in the browser's own select, or set `options` from code.

## Properties

| Property         | Attribute          | Description                                                                                                                                                                                                        | Type                                                                           | Default        |
| ---------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------ | -------------- |
| `clearLabel`     | `clear-label`      | What screen readers announce for the clear button.                                                                                                                                                                 | `string`                                                                       | `'Clear'`      |
| `emptyLabel`     | `empty-label`      | What the menu shows when there are no options, or none that fit the filter.                                                                                                                                        | `string`                                                                       | `'No results'` |
| `errorMessages`  | --                 | Your own texts for errors, by type, such as `required`.                                                                                                                                                            | `Partial<Record<FormErrorType, string>> & Record<string, string> \| undefined` | `undefined`    |
| `errors`         | `errors`           | Errors to show below the field, for example from a server: a text, or a list from code.                                                                                                                            | `FormError[] \| string \| undefined`                                           | `undefined`    |
| `filterLabel`    | `filter-label`     | The hint in the filter, which screen readers also announce.                                                                                                                                                        | `string`                                                                       | `'Filter'`     |
| `hasClearButton` | `has-clear-button` | Shows a button that empties the field while something is selected.                                                                                                                                                 | `boolean`                                                                      | `false`        |
| `hasFilter`      | `has-filter`       | Shows a field above the options to search in them.                                                                                                                                                                 | `boolean`                                                                      | `false`        |
| `isDisabled`     | `is-disabled`      | Stops people from changing it, and leaves it out of the form.                                                                                                                                                      | `boolean`                                                                      | `false`        |
| `isRequired`     | `is-required`      | Whether the form can only be sent when something is selected.                                                                                                                                                      | `boolean`                                                                      | `false`        |
| `label`          | `label`            | Label text.                                                                                                                                                                                                        | `string`                                                                       | `''`           |
| `name`           | `name`             | Name of the field in the form.                                                                                                                                                                                     | `string \| undefined`                                                          | `undefined`    |
| `options`        | --                 | The options, from code. Without it, they come from the `option` and `optgroup` tags inside the element.                                                                                                            | `(SelectOption \| SelectOptionGroup)[] \| undefined`                           | `undefined`    |
| `placeholder`    | `placeholder`      | What the field shows while nothing is selected.                                                                                                                                                                    | `string`                                                                       | `'Select'`     |
| `tooltip`        | `tooltip`          | Explains the field on a question mark icon next to the label. Only use it for something that needs an explanation. It is a text or simple HTML, or from code an object with that as `content` and your own `icon`. | `string \| undefined \| { content: string; icon?: string \| undefined; }`      | `undefined`    |
| `value`          | `value`            | The value of the selected option, or an empty text. Starts with the option that has `selected`.                                                                                                                    | `string`                                                                       | `''`           |
| `variant`        | `variant`          | The look of the field: a border on all sides, only a line below it, or a light background without a border. By default `outlined`, or what the app chose with `formService`.                                       | `"filled" \| "outlined" \| "underlined" \| undefined`                          | `undefined`    |


## Events

| Event       | Description                                                                                     | Type                              |
| ----------- | ----------------------------------------------------------------------------------------------- | --------------------------------- |
| `zweChange` | Fires after a person changes what is selected, not after a change from code. It doesn't bubble. | `CustomEvent<{ value: string; }>` |


## Slots

| Slot      | Description                                        |
| --------- | -------------------------------------------------- |
| `"label"` | Rich label content. Replaces the `label` property. |


## Shadow Parts

| Part            | Description                                              |
| --------------- | -------------------------------------------------------- |
| `"arrow"`       | The arrow at the end of the box.                         |
| `"box"`         | The box around the text, the clear button and the arrow. |
| `"clear"`       | The button that empties the field.                       |
| `"control"`     | The text in the box.                                     |
| `"errors"`      | The errors below the field.                              |
| `"filter"`      | The field to search in the options.                      |
| `"group-label"` | The heading of a group of options.                       |
| `"label"`       | The label above the field.                               |
| `"menu"`        | The menu with the options.                               |
| `"option"`      | An option in the menu.                                   |


## CSS Custom Properties

| Name                               | Description                                                                                                   |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `--zwe-select-active-border-color` | Color of the border while the field is hovered or has the focus. Only with the focus in the `filled` variant. |
| `--zwe-select-active-color`        | Color of what is selected in the menu, and of the line below a filter with the focus.                         |
| `--zwe-select-background`          | Background of the field. The `filled` variant has a light one by default.                                     |
| `--zwe-select-border-color`        | Color of the border. The `filled` variant has none.                                                           |


----------------------------------------------


