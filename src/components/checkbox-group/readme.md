# zwe-checkbox-group



<!-- Auto Generated Below -->


## Overview

A question with several options, of which people choose any number.
It takes part in a surrounding form, which gets one entry for every checked box.

## Properties

| Property         | Attribute          | Description                                                                                                                                                                                                        | Type                                                                                      | Default     |
| ---------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- | ----------- |
| `errorMessages`  | --                 | Your own texts for errors, by type, such as `required`.                                                                                                                                                            | `Partial<Record<FormErrorType, string>> & Record<string, string> \| undefined`            | `undefined` |
| `errors`         | `errors`           | Errors to show below the group, for example from a server: a text, or a list from code.                                                                                                                            | `FormError[] \| string \| undefined`                                                      | `undefined` |
| `isDisabled`     | `is-disabled`      | Stops people from changing it, and leaves it out of the form.                                                                                                                                                      | `boolean`                                                                                 | `false`     |
| `isRequired`     | `is-required`      | Whether the form can only be sent when at least one box is checked.                                                                                                                                                | `boolean`                                                                                 | `false`     |
| `label`          | `label`            | Label above the options. Screen readers announce it with them, so always set it.                                                                                                                                   | `string`                                                                                  | `''`        |
| `name`           | `name`             | Name of the field in the form. Use it here or on the checkboxes, not on both.                                                                                                                                      | `string \| undefined`                                                                     | `undefined` |
| `orientation`    | `orientation`      | Puts the options below each other or next to each other. By default, only buttons are next to each other.                                                                                                          | `"column" \| "row" \| undefined`                                                          | `undefined` |
| `selectAllLabel` | `select-all-label` | Adds a checkbox with this label above the others, that checks or unchecks all of them.                                                                                                                             | `string`                                                                                  | `''`        |
| `tooltip`        | `tooltip`          | Explains the group on a question mark icon next to the label. Only use it for something that needs an explanation. It is a text or simple HTML, or from code an object with that as `content` and your own `icon`. | `string \| undefined \| { content: string; icon?: string \| undefined; }`                 | `undefined` |
| `value`          | --                 | The values of the checked boxes. Set a new array to change it. Starts with the boxes that have `is-checked`.                                                                                                       | `string[] \| undefined`                                                                   | `undefined` |
| `variant`        | `variant`          | Shows the options as buttons. Merged ones have no gap, and go below each other when a row doesn't fit.                                                                                                             | `"buttons" \| "default" \| "merged-buttons" \| "small-buttons" \| "small-merged-buttons"` | `'default'` |


## Events

| Event       | Description                                                                                     | Type                                |
| ----------- | ----------------------------------------------------------------------------------------------- | ----------------------------------- |
| `zweChange` | Fires after a person checks or unchecks a box, not after a change from code. It doesn't bubble. | `CustomEvent<{ value: string[]; }>` |


## Slots

| Slot | Description                                                                         |
| ---- | ----------------------------------------------------------------------------------- |
|      | One or more `zwe-checkbox` elements. They can be inside other tags, such as a grid. |


## Shadow Parts

| Part           | Description                              |
| -------------- | ---------------------------------------- |
| `"errors"`     | The errors below the options.            |
| `"label"`      | The label above the options.             |
| `"options"`    | The box around the options.              |
| `"select-all"` | The checkbox that checks all the others. |


## Dependencies

### Depends on

- [zwe-checkbox](../checkbox)

### Graph
```mermaid
graph TD;
  zwe-checkbox-group --> zwe-checkbox
  zwe-checkbox --> zwe-icon
  style zwe-checkbox-group fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------


