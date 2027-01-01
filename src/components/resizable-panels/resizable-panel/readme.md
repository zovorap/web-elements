# zwe-resizable-panel



<!-- Auto Generated Below -->


## Overview

One panel of `zwe-resizable-panels`. Content that doesn't fit scrolls inside it.

## Properties

| Property  | Attribute  | Description                                                                                                                                                                                                                                                       | Type                  | Default     |
| --------- | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- | ----------- |
| `label`   | `label`    | What the panel is, such as “Orders”. Only for the name of the divider after it, which screen readers announce.                                                                                                                                                    | `string`              | `''`        |
| `maxSize` | `max-size` | How large people can make it, such as `400px` or `50%`.                                                                                                                                                                                                           | `string \| undefined` | `undefined` |
| `minSize` | `min-size` | How small people can make it, such as `200px` or `25%`.                                                                                                                                                                                                           | `string`              | `'5rem'`    |
| `size`    | `size`     | The width, or the height in a column. It changes when people resize the panel. A percentage such as `30%` follows the room, and a size such as `300px` or `20rem` stays the same. A number without a unit is in pixels. Panels without a size share what is left. | `string \| undefined` | `undefined` |


## Slots

| Slot | Description               |
| ---- | ------------------------- |
|      | The content of the panel. |


## Shadow Parts

| Part        | Description                                           |
| ----------- | ----------------------------------------------------- |
| `"content"` | The box around the content.                           |
| `"divider"` | The divider after the panel. The last panel has none. |
| `"handle"`  | The handle on the divider.                            |


----------------------------------------------


