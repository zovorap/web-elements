# zwe-radio-group



<!-- Auto Generated Below -->


## Overview

A question with several options, of which people choose one.
It takes part in a surrounding form like the browser's own radio buttons.

## Properties

| Property      | Attribute     | Description                                                                                               | Type                                                                                      | Default     |
| ------------- | ------------- | --------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | ----------- |
| `isDisabled`  | `is-disabled` | Stops people from changing it, and leaves it out of the form.                                             | `boolean`                                                                                 | `false`     |
| `isRequired`  | `is-required` | Whether the form can only be sent when an option is chosen.                                               | `boolean`                                                                                 | `false`     |
| `label`       | `label`       | Label above the options. Screen readers announce it with them, so always set it.                          | `string`                                                                                  | `''`        |
| `name`        | `name`        | Name of the field in the form.                                                                            | `string \| undefined`                                                                     | `undefined` |
| `orientation` | `orientation` | Puts the options below each other or next to each other. By default, only buttons are next to each other. | `"column" \| "row" \| undefined`                                                          | `undefined` |
| `value`       | `value`       | The value of the chosen option. Starts with the option that has `is-checked`.                             | `string \| undefined`                                                                     | `undefined` |
| `variant`     | `variant`     | Shows the options as buttons. Merged ones have no gap, and go below each other when a row doesn't fit.    | `"buttons" \| "default" \| "merged-buttons" \| "small-buttons" \| "small-merged-buttons"` | `'default'` |


## Events

| Event       | Description                                                                                   | Type                              |
| ----------- | --------------------------------------------------------------------------------------------- | --------------------------------- |
| `zweChange` | Fires after a person chooses another option, not after a change from code. It doesn't bubble. | `CustomEvent<{ value: string; }>` |


## Slots

| Slot | Description                                                                             |
| ---- | --------------------------------------------------------------------------------------- |
|      | Two or more `zwe-radio-button` elements. They can be inside other tags, such as a grid. |


## Shadow Parts

| Part        | Description                  |
| ----------- | ---------------------------- |
| `"label"`   | The label above the options. |
| `"options"` | The box around the options.  |


----------------------------------------------


