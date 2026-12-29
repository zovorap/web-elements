# zwe-busy-indicator



<!-- Auto Generated Below -->


## Overview

Shows that something is loading or being saved, over a part of the page, over all of it, or in a line of text.
Turn it on and off with `is-busy`. Short waits show nothing, and it never just flashes.

## Properties

| Property      | Attribute      | Description                                                                                           | Type                             | Default     |
| ------------- | -------------- | ----------------------------------------------------------------------------------------------------- | -------------------------------- | ----------- |
| `delay`       | `delay`        | How many milliseconds to wait before it appears, so that short waits show nothing.                    | `number`                         | `500`       |
| `isBusy`      | `is-busy`      | Whether something is going on.                                                                        | `boolean`                        | `false`     |
| `label`       | `label`        | Text below the animation, or next to it with `inline`. Without it, screen readers announce "Loading". | `string`                         | `''`        |
| `minDuration` | `min-duration` | How many milliseconds it stays at least once it has appeared, so that it doesn't flash.               | `number`                         | `1000`      |
| `placement`   | `placement`    | What it covers: the closest parent with a CSS `position`, the whole `page`, or nothing with `inline`. | `"inline" \| "page" \| "parent"` | `'parent'`  |
| `type`        | `type`         | How it looks.                                                                                         | `"dots" \| "spinner"`            | `'spinner'` |


## Shadow Parts

| Part          | Description                                                      |
| ------------- | ---------------------------------------------------------------- |
| `"animation"` | The spinner or the dots.                                         |
| `"label"`     | The text of `label`.                                             |
| `"overlay"`   | The layer over the content. Not there with `placement="inline"`. |


## CSS Custom Properties

| Name                              | Description                                                                                                                                           |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--zwe-busy-indicator-background` | Layer over the content. A see-through page background by default.                                                                                     |
| `--zwe-busy-indicator-color`      | Color of the animation. The accent color by default, and the text color with `inline`.                                                                |
| `--zwe-busy-indicator-duration`   | Length of one turn of the outer circle, `0.8s` by default, or of one round of the dots, `1s` by default. The inner circle takes three quarters of it. |
| `--zwe-busy-indicator-size`       | Size of the animation. `3rem` by default, and as large as the text with `inline`.                                                                     |


## Dependencies

### Depends on

- [zwe-icon](../icon)

### Graph
```mermaid
graph TD;
  zwe-busy-indicator --> zwe-icon
  style zwe-busy-indicator fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------


