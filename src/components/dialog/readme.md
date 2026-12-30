# zwe-dialog



<!-- Auto Generated Below -->


## Overview

A window on top of the page, for a question or a short task. The page behind it can't be used while it is open.
To ask something from code, use `dialogService`, which needs no tag in the page.

Long content scrolls, while the heading and the buttons stay visible. With a mouse, people can drag the dialog by
its header.

## Properties

| Property     | Attribute     | Description                                                                                                                                                                          | Type                          | Default    |
| ------------ | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------- | ---------- |
| `closeLabel` | `close-label` | What screen readers call the close button.                                                                                                                                           | `string`                      | `'Close'`  |
| `closedBy`   | `closed-by`   | How people can close it: with the close button, Escape or a click outside it (`any`), with only the first two (`button`), or not at all (`none`). It can always be closed from code. | `"any" \| "button" \| "none"` | `'button'` |
| `heading`    | `heading`     | Heading text. Screen readers announce it when the dialog opens, so always set it.                                                                                                    | `string`                      | `''`       |
| `isOpen`     | `is-open`     | Whether the dialog is open.                                                                                                                                                          | `boolean`                     | `false`    |


## Events

| Event            | Description                                                                                                                                              | Type                                                          |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `zweBeforeClose` | Fires before a person closes the dialog with the close button, Escape or a click outside it. Call `preventDefault()` to keep it open. It doesn't bubble. | `CustomEvent<{ reason: "button" \| "escape" \| "outside"; }>` |
| `zweClose`       | Fires after the dialog closes, with the reason. It doesn't bubble.                                                                                       | `CustomEvent<{ reason: DialogCloseReason; }>`                 |


## Slots

| Slot        | Description                                                                           |
| ----------- | ------------------------------------------------------------------------------------- |
|             | The content.                                                                          |
| `"actions"` | The buttons below the content.                                                        |
| `"toast"`   | Only for the messages of `toastService`, which move in here while the dialog is open. |


## Shadow Parts

| Part         | Description                                     |
| ------------ | ----------------------------------------------- |
| `"actions"`  | The box around the buttons.                     |
| `"backdrop"` | The layer over the page.                        |
| `"close"`    | The close button.                               |
| `"content"`  | The box around the content.                     |
| `"dialog"`   | The box.                                        |
| `"header"`   | The line with the heading and the close button. |
| `"heading"`  | The heading.                                    |


## CSS Custom Properties

| Name                               | Description                                                                        |
| ---------------------------------- | ---------------------------------------------------------------------------------- |
| `--zwe-dialog-backdrop-background` | Layer over the page.                                                               |
| `--zwe-dialog-background`          | Background of the box.                                                             |
| `--zwe-dialog-border-color`        | Color of the lines above and below content that scrolls.                           |
| `--zwe-dialog-color`               | Text color.                                                                        |
| `--zwe-dialog-padding`             | Space between the edge of the box and what is in it.                               |
| `--zwe-dialog-width`               | Largest width of the box, `32rem` by default. It never gets wider than the screen. |


## Dependencies

### Depends on

- [zwe-icon](../icon)

### Graph
```mermaid
graph TD;
  zwe-dialog --> zwe-icon
  style zwe-dialog fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------


