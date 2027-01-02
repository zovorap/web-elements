# zwe-resizable-panels



<!-- Auto Generated Below -->


## Overview

Two or more panels next to each other or below each other, with dividers between them that people can move.
When there is too little room, the panels are below each other at their own height, without resizing.

## Properties

| Property              | Attribute               | Description                                                                                                                                                                                                          | Type                | Default            |
| --------------------- | ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- | ------------------ |
| `dividerLabel`        | `divider-label`         | What screen readers call a divider with `hasKeyboardResizing`. `{label}` is the `label` of the panel before it.                                                                                                      | `string`            | `'Resize {label}'` |
| `hasKeyboardResizing` | `has-keyboard-resizing` | Lets people also move the dividers with the keyboard: with Tab, and then the arrow keys, Home and End. Turn it on for people who can't use a mouse or touch, unless the app needs the arrow keys for something else. | `boolean`           | `false`            |
| `orientation`         | `orientation`           | Whether the panels are next to each other (`row`) or below each other (`column`). A column needs a height.                                                                                                           | `"column" \| "row"` | `'row'`            |
| `stackBelow`          | `stack-below`           | Stacks the panels of a row when the element is narrower than this many pixels. With 0, only when their smallest sizes don't fit.                                                                                     | `number`            | `480`              |


## Events

| Event       | Description                                                                                                                   | Type                                |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| `zweResize` | Fires after a person resizes panels, not after a change from code. While dragging, it waits until the end. It doesn't bubble. | `CustomEvent<{ sizes: string[]; }>` |


## Slots

| Slot | Description                                 |
| ---- | ------------------------------------------- |
|      | Two or more `zwe-resizable-panel` elements. |


## CSS Custom Properties

| Name                                   | Description                                                                                                                             |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `--zwe-resizable-panels-active-color`  | Color of the line and the handle while hovered or dragged.                                                                              |
| `--zwe-resizable-panels-divider-color` | Color of the line between two panels.                                                                                                   |
| `--zwe-resizable-panels-divider-size`  | Room between two panels, with the line in the middle. By default, only the line itself, so that the backgrounds of the panels reach it. |
| `--zwe-resizable-panels-focus-color`   | Color of the keyboard focus ring around the handle.                                                                                     |
| `--zwe-resizable-panels-handle-color`  | Color of the handle on that line.                                                                                                       |
| `--zwe-resizable-panels-padding`       | Space around the content of each panel, `0` by default.                                                                                 |


----------------------------------------------


