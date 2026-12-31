# zwe-checkbox



<!-- Auto Generated Below -->


## Overview

A box that people check or uncheck. Use it on its own, or inside `zwe-checkbox-group`.
It takes part in a surrounding form like the browser's own checkbox.

## Properties

| Property          | Attribute          | Description                                                                                                                                                                                                                                                       | Type                                                                           | Default     |
| ----------------- | ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | ----------- |
| `errorMessages`   | --                 | Your own texts for errors, by type, such as `required`.                                                                                                                                                                                                           | `Partial<Record<FormErrorType, string>> & Record<string, string> \| undefined` | `undefined` |
| `errors`          | `errors`           | Errors to show below the checkbox, for example from a server: a text, or a list from code.                                                                                                                                                                        | `FormError[] \| string \| undefined`                                           | `undefined` |
| `isChecked`       | `is-checked`       | Whether the box is checked.                                                                                                                                                                                                                                       | `boolean`                                                                      | `false`     |
| `isDisabled`      | `is-disabled`      | Stops people from changing it, and leaves it out of the form.                                                                                                                                                                                                     | `boolean`                                                                      | `false`     |
| `isIndeterminate` | `is-indeterminate` | Shows a small square instead of a check mark, for a box that stands for several others. A click ends it. Has no effect inside `zwe-checkbox-group`.                                                                                                               | `boolean`                                                                      | `false`     |
| `isRequired`      | `is-required`      | Whether the form can only be sent when the box is checked.                                                                                                                                                                                                        | `boolean`                                                                      | `false`     |
| `label`           | `label`            | Label text.                                                                                                                                                                                                                                                       | `string`                                                                       | `''`        |
| `labelPosition`   | `label-position`   | Whether the label is before (`start`) or after (`end`) the box. Has no effect inside `zwe-checkbox-group`, where all labels are after their boxes.                                                                                                                | `"end" \| "start"`                                                             | `'end'`     |
| `name`            | `name`             | Name of the field in the form. Leave it out when the group around it has one.                                                                                                                                                                                     | `string \| undefined`                                                          | `undefined` |
| `tooltip`         | `tooltip`          | Explains the checkbox on a question mark icon next to the label. Only use it for something that needs an explanation. It is a text or simple HTML, or from code an object with that as `content` and your own `icon`. It has no effect on the buttons of a group. | `string \| undefined \| { content: string; icon?: string \| undefined; }`      | `undefined` |
| `value`           | `value`            | What the form sends for the name while the box is checked. In a group, every checkbox needs its own.                                                                                                                                                              | `string`                                                                       | `'on'`      |


## Events

| Event       | Description                                                                                       | Type                                   |
| ----------- | ------------------------------------------------------------------------------------------------- | -------------------------------------- |
| `zweChange` | Fires after a person checks or unchecks the box, not after a change from code. It doesn't bubble. | `CustomEvent<{ isChecked: boolean; }>` |


## Slots

| Slot | Description                                        |
| ---- | -------------------------------------------------- |
|      | Rich label content. Replaces the `label` property. |


## Shadow Parts

| Part       | Description                                                     |
| ---------- | --------------------------------------------------------------- |
| `"box"`    | The box, or the whole surface of a button.                      |
| `"errors"` | The errors below it.                                            |
| `"label"`  | The label next to the box.                                      |
| `"mark"`   | The check mark in the box, or the square of `is-indeterminate`. |


## CSS Custom Properties

| Name                          | Description                                                           |
| ----------------------------- | --------------------------------------------------------------------- |
| `--zwe-checkbox-active-color` | Color of a checked box, a hovered border and the keyboard focus ring. |
| `--zwe-checkbox-border-color` | Border color of an empty box.                                         |
| `--zwe-checkbox-mark-color`   | Color of the check mark.                                              |
| `--zwe-checkbox-size`         | Width and height of the box.                                          |


## Dependencies

### Used by

 - [zwe-checkbox-group](../checkbox-group)

### Depends on

- [zwe-icon](../icon)

### Graph
```mermaid
graph TD;
  zwe-checkbox --> zwe-icon
  zwe-checkbox-group --> zwe-checkbox
  style zwe-checkbox fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------


