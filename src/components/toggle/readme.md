# zwe-toggle



<!-- Auto Generated Below -->


## Overview

A switch that people turn on or off. It works like `zwe-checkbox`, also in a form, but looks different.
Use it for a single setting, usually one that takes effect right away.

## Properties

| Property        | Attribute        | Description                                                                                                                                                                                                         | Type                                                                           | Default     |
| --------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | ----------- |
| `errorMessages` | --               | Your own texts for errors, by type, such as `required`.                                                                                                                                                             | `Partial<Record<FormErrorType, string>> & Record<string, string> \| undefined` | `undefined` |
| `errors`        | `errors`         | Errors to show below the toggle, for example from a server: a text, or a list from code.                                                                                                                            | `FormError[] \| string \| undefined`                                           | `undefined` |
| `isChecked`     | `is-checked`     | Whether the toggle is on.                                                                                                                                                                                           | `boolean`                                                                      | `false`     |
| `isDisabled`    | `is-disabled`    | Stops people from changing it, and leaves it out of the form.                                                                                                                                                       | `boolean`                                                                      | `false`     |
| `isRequired`    | `is-required`    | Whether the form can only be sent when the toggle is on.                                                                                                                                                            | `boolean`                                                                      | `false`     |
| `label`         | `label`          | Label text.                                                                                                                                                                                                         | `string`                                                                       | `''`        |
| `labelPosition` | `label-position` | Whether the label is before (`start`) or after (`end`) the switch.                                                                                                                                                  | `"end" \| "start"`                                                             | `'end'`     |
| `name`          | `name`           | Name of the field in the form.                                                                                                                                                                                      | `string \| undefined`                                                          | `undefined` |
| `tooltip`       | `tooltip`        | Explains the toggle on a question mark icon next to the label. Only use it for something that needs an explanation. It is a text or simple HTML, or from code an object with that as `content` and your own `icon`. | `string \| undefined \| { content: string; icon?: string \| undefined; }`      | `undefined` |
| `value`         | `value`          | What the form sends for the name while the toggle is on.                                                                                                                                                            | `string`                                                                       | `'on'`      |
| `variant`       | `variant`        | With `small`, the switch is smaller, and the label keeps its size. That suits a part of a page, such as a card or a table.                                                                                          | `"default" \| "small"`                                                         | `'default'` |


## Events

| Event       | Description                                                                               | Type                                   |
| ----------- | ----------------------------------------------------------------------------------------- | -------------------------------------- |
| `zweChange` | Fires after a person turns it on or off, not after a change from code. It doesn't bubble. | `CustomEvent<{ isChecked: boolean; }>` |


## Slots

| Slot | Description                                        |
| ---- | -------------------------------------------------- |
|      | Rich label content. Replaces the `label` property. |


## Shadow Parts

| Part       | Description                        |
| ---------- | ---------------------------------- |
| `"errors"` | The errors below it.               |
| `"label"`  | The label next to the switch.      |
| `"thumb"`  | The round thumb.                   |
| `"track"`  | The track that the thumb moves in. |


## CSS Custom Properties

| Name                        | Description                                                                                          |
| --------------------------- | ---------------------------------------------------------------------------------------------------- |
| `--zwe-toggle-active-color` | Color of the track while it is on, a hovered border and the keyboard focus ring.                     |
| `--zwe-toggle-border-color` | Color of the border and the thumb while it is off.                                                   |
| `--zwe-toggle-mark-color`   | Color of the thumb while it is on.                                                                   |
| `--zwe-toggle-size`         | Height of the switch. The width follows it. `1.25rem` by default, and `1rem` in the `small` variant. |


----------------------------------------------


