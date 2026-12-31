# zwe-textarea



<!-- Auto Generated Below -->


## Overview

A field for text of several lines. It takes part in a surrounding form like the browser's own textarea.

## Properties

| Property        | Attribute       | Description                                                                                                                                                                                                        | Type                                                                           | Default     |
| --------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------ | ----------- |
| `errorMessages` | --              | Your own texts for errors, by type, such as `required`.                                                                                                                                                            | `Partial<Record<FormErrorType, string>> & Record<string, string> \| undefined` | `undefined` |
| `errors`        | `errors`        | Errors to show below the field, for example from a server: a text, or a list from code.                                                                                                                            | `FormError[] \| string \| undefined`                                           | `undefined` |
| `hasCounter`    | `has-counter`   | Shows how many characters there are, and how many fit.                                                                                                                                                             | `boolean`                                                                      | `false`     |
| `isAutoSized`   | `is-auto-sized` | Whether the field grows with its text, so that it never scrolls.                                                                                                                                                   | `boolean`                                                                      | `false`     |
| `isDisabled`    | `is-disabled`   | Stops people from changing it, and leaves it out of the form.                                                                                                                                                      | `boolean`                                                                      | `false`     |
| `isReadonly`    | `is-readonly`   | Stops people from changing it, but they can still select the text, and the form sends it.                                                                                                                          | `boolean`                                                                      | `false`     |
| `isRequired`    | `is-required`   | Whether the form can only be sent when there is something in the field.                                                                                                                                            | `boolean`                                                                      | `false`     |
| `label`         | `label`         | Label text.                                                                                                                                                                                                        | `string`                                                                       | `''`        |
| `maxLength`     | `max-length`    | How many characters fit. People can type more, but then the form can't be sent.                                                                                                                                    | `number \| undefined`                                                          | `undefined` |
| `name`          | `name`          | Name of the field in the form.                                                                                                                                                                                     | `string \| undefined`                                                          | `undefined` |
| `placeholder`   | `placeholder`   | An example or a hint, shown while the field is empty.                                                                                                                                                              | `string`                                                                       | `''`        |
| `rows`          | `rows`          | Height in lines. By default 3, or 1 with `is-auto-sized`.                                                                                                                                                          | `number \| undefined`                                                          | `undefined` |
| `tooltip`       | `tooltip`       | Explains the field on a question mark icon next to the label. Only use it for something that needs an explanation. It is a text or simple HTML, or from code an object with that as `content` and your own `icon`. | `string \| undefined \| { content: string; icon?: string \| undefined; }`      | `undefined` |
| `value`         | `value`         | The text in the field.                                                                                                                                                                                             | `string`                                                                       | `''`        |
| `variant`       | `variant`       | The look of the field: a border on all sides, only a line below it, or a light background without a border. By default `outlined`, or what the app chose with `formService`.                                       | `"filled" \| "outlined" \| "underlined" \| undefined`                          | `undefined` |


## Events

| Event       | Description                                                                                    | Type                              |
| ----------- | ---------------------------------------------------------------------------------------------- | --------------------------------- |
| `zweChange` | Fires when a person has changed the text and then leaves the field. It doesn't bubble.         | `CustomEvent<{ value: string; }>` |
| `zweInput`  | Fires after every change that a person makes, not after a change from code. It doesn't bubble. | `CustomEvent<{ value: string; }>` |


## Slots

| Slot | Description                                        |
| ---- | -------------------------------------------------- |
|      | Rich label content. Replaces the `label` property. |


## Shadow Parts

| Part        | Description                                |
| ----------- | ------------------------------------------ |
| `"box"`     | The box around the text.                   |
| `"control"` | The browser's own textarea inside the box. |
| `"counter"` | The number of characters.                  |
| `"errors"`  | The errors below the field.                |
| `"label"`   | The label above the field.                 |


## CSS Custom Properties

| Name                                 | Description                                                                                                   |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| `--zwe-textarea-active-border-color` | Color of the border while the field is hovered or has the focus. Only with the focus in the `filled` variant. |
| `--zwe-textarea-background`          | Background of the field. The `filled` variant has a light one by default.                                     |
| `--zwe-textarea-border-color`        | Color of the border. The `filled` variant has none.                                                           |


----------------------------------------------


