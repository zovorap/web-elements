# zwe-radio-button



<!-- Auto Generated Below -->


## Overview

One of the options of a `zwe-radio-group`. The group handles clicks, keys and the form,
so a radio button does nothing without one.

## Properties

| Property     | Attribute     | Description                                                                            | Type      | Default |
| ------------ | ------------- | -------------------------------------------------------------------------------------- | --------- | ------- |
| `isChecked`  | `is-checked`  | Whether this option is chosen. Setting the group's `value` does the same.              | `boolean` | `false` |
| `isDisabled` | `is-disabled` | Stops people from choosing this option.                                                | `boolean` | `false` |
| `label`      | `label`       | Label text.                                                                            | `string`  | `''`    |
| `value`      | `value`       | What the group's value becomes when this option is chosen. Every option needs its own. | `string`  | `'on'`  |


## Slots

| Slot | Description                                                                          |
| ---- | ------------------------------------------------------------------------------------ |
|      | Rich label content. Replaces the `label` property. Keep links and buttons out of it. |


## Shadow Parts

| Part      | Description                                   |
| --------- | --------------------------------------------- |
| `"box"`   | The circle, or the whole surface of a button. |
| `"label"` | The label next to the circle.                 |
| `"mark"`  | The dot in the circle.                        |


## CSS Custom Properties

| Name                              | Description                                                               |
| --------------------------------- | ------------------------------------------------------------------------- |
| `--zwe-radio-button-border-color` | Border color of an empty circle.                                          |
| `--zwe-radio-button-color`        | Color of the chosen circle, a hovered border and the keyboard focus ring. |
| `--zwe-radio-button-mark-color`   | Color of the dot.                                                         |
| `--zwe-radio-button-size`         | Width and height of the circle.                                           |


----------------------------------------------


