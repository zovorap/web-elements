# zwe-popover



<!-- Auto Generated Below -->


## Overview

A box with any content, such as a few fields or a longer explanation. It opens next to a button when people click
that. The rest of the page still works while it is open. For a short text on hover, use `zwe-tooltip`.

Long content scrolls, while the heading stays visible.

## Properties

| Property     | Attribute     | Description                                                                                                                                                                                                                                                                              | Type                                                                                                                                                                | Default    |
| ------------ | ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| `closeLabel` | `close-label` | What screen readers call the close button.                                                                                                                                                                                                                                               | `string`                                                                                                                                                            | `'Close'`  |
| `closedBy`   | `closed-by`   | How people can close it: with the close button, Escape, or a click or the Tab key that goes somewhere else on the page (`any`), with only the first two (`button`), or with none of them (`none`). A click on the trigger always closes it.                                              | `"any" \| "button" \| "none"`                                                                                                                                       | `'any'`    |
| `distance`   | `distance`    | How many pixels there are between the trigger and the popover. With a negative number, the popover overlaps the trigger, but only on the side of `placement`. If it moves to another side, the default distance is used instead.                                                         | `number`                                                                                                                                                            | `6`        |
| `heading`    | `heading`     | Heading text. Screen readers announce it when the popover opens. Without it, they use the text of the trigger.                                                                                                                                                                           | `string`                                                                                                                                                            | `''`       |
| `isOpen`     | `is-open`     | Whether the popover is open. A click on the element in the `trigger` slot changes it.                                                                                                                                                                                                    | `boolean`                                                                                                                                                           | `false`    |
| `placement`  | `placement`   | Where it shows: `top`, `bottom`, `start` or `end`, in the middle of that side. To line up the edges instead, add the edge: `top-start`, `top-end`, `bottom-start`, `bottom-end`, `start-top`, `start-bottom`, `end-top` or `end-bottom`. It moves to another side when there is no room. | `"bottom" \| "bottom-end" \| "bottom-start" \| "end" \| "end-bottom" \| "end-top" \| "start" \| "start-bottom" \| "start-top" \| "top" \| "top-end" \| "top-start"` | `'bottom'` |


## Events

| Event            | Description                                                                                                                                                                                      | Type                                                                       |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| `zweBeforeClose` | Fires before a person closes the popover with the trigger, the close button, Escape, or a click or the Tab key that goes outside it. Call `preventDefault()` to keep it open. It doesn't bubble. | `CustomEvent<{ reason: "button" \| "escape" \| "outside" \| "trigger"; }>` |
| `zweClose`       | Fires after the popover closes, with the reason. It doesn't bubble.                                                                                                                              | `CustomEvent<{ reason: PopoverCloseReason; }>`                             |
| `zweOpen`        | Fires after the popover opens. It doesn't bubble.                                                                                                                                                | `CustomEvent<void>`                                                        |


## Slots

| Slot        | Description                                                                    |
| ----------- | ------------------------------------------------------------------------------ |
|             | The content.                                                                   |
| `"trigger"` | The one element that opens it, usually a button. An icon or a text also works. |


## Shadow Parts

| Part        | Description                                     |
| ----------- | ----------------------------------------------- |
| `"close"`   | The close button.                               |
| `"content"` | The box around the content.                     |
| `"header"`  | The line with the heading and the close button. |
| `"heading"` | The heading.                                    |
| `"popover"` | The box.                                        |


## CSS Custom Properties

| Name                         | Description                                                                        |
| ---------------------------- | ---------------------------------------------------------------------------------- |
| `--zwe-popover-background`   | Background of the box.                                                             |
| `--zwe-popover-border-color` | Color of the edge of the box, and of the line above content that scrolls.          |
| `--zwe-popover-color`        | Text color.                                                                        |
| `--zwe-popover-padding`      | Space between the edge of the box and what is in it.                               |
| `--zwe-popover-width`        | Largest width of the box, `24rem` by default. It never gets wider than the screen. |


## Dependencies

### Depends on

- [zwe-icon](../icon)

### Graph
```mermaid
graph TD;
  zwe-popover --> zwe-icon
  style zwe-popover fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------


