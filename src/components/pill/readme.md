# zwe-pill



<!-- Auto Generated Below -->


## Overview

A word or a number in a small round box, such as a status or a count. It only shows something: people can't click it.

## Properties

| Property | Attribute | Description                                                                           | Type                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Default     |
| -------- | --------- | ------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `icon`   | `icon`    | An icon before the text.                                                              | `"arrow-down" \| "arrow-left" \| "arrow-right" \| "arrow-up" \| "calendar" \| "calendar-solid" \| "check" \| "chevron-down" \| "chevron-left" \| "chevron-right" \| "chevron-up" \| "chevrons-up-down" \| "circle-alert" \| "circle-alert-solid" \| "circle-check" \| "circle-check-solid" \| "circle-question-mark" \| "circle-question-mark-solid" \| "circle-x" \| "circle-x-solid" \| "clock" \| "clock-solid" \| "copy" \| "copy-solid" \| "download" \| "ellipsis" \| "ellipsis-vertical" \| "external-link" \| "eye" \| "eye-off" \| "eye-solid" \| "funnel" \| "funnel-solid" \| "house" \| "house-solid" \| "info" \| "info-solid" \| "loader-circle" \| "lock" \| "lock-solid" \| "mail" \| "mail-solid" \| "menu" \| "minus" \| "pencil" \| "pencil-solid" \| "plus" \| "search" \| "settings" \| "settings-solid" \| "star" \| "star-solid" \| "trash" \| "trash-solid" \| "triangle-alert" \| "triangle-alert-solid" \| "upload" \| "user" \| "user-solid" \| "web-elements" \| "x" \| undefined` | `undefined` |
| `type`   | `type`    | What it means. Sets the color, which is not announced, so the text has to say it too. | `"error" \| "info" \| "neutral" \| "success" \| "warning"`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | `'neutral'` |


## Slots

| Slot | Description                                                                                               |
| ---- | --------------------------------------------------------------------------------------------------------- |
|      | The text. Keep it to one or two words, because it stays on one line and is cut off when there is no room. |


## Shadow Parts

| Part     | Description               |
| -------- | ------------------------- |
| `"icon"` | The icon before the text. |
| `"pill"` | The box.                  |
| `"text"` | The text.                 |


## CSS Custom Properties

| Name                            | Description                                                                                   |
| ------------------------------- | --------------------------------------------------------------------------------------------- |
| `--zwe-pill-error-background`   | Background of an `error` pill, instead of the tint.                                           |
| `--zwe-pill-error-color`        | The same for an `error` pill.                                                                 |
| `--zwe-pill-info-background`    | Background of an `info` pill, instead of the tint.                                            |
| `--zwe-pill-info-color`         | The same for an `info` pill.                                                                  |
| `--zwe-pill-neutral-background` | Background of a `neutral` pill, instead of the tint.                                          |
| `--zwe-pill-neutral-color`      | Color of the text and the icon of a `neutral` pill, and a light tint of it as the background. |
| `--zwe-pill-success-background` | Background of a `success` pill, instead of the tint.                                          |
| `--zwe-pill-success-color`      | The same for a `success` pill.                                                                |
| `--zwe-pill-warning-background` | Background of a `warning` pill, instead of the tint.                                          |
| `--zwe-pill-warning-color`      | The same for a `warning` pill.                                                                |


## Dependencies

### Depends on

- [zwe-icon](../icon)

### Graph
```mermaid
graph TD;
  zwe-pill --> zwe-icon
  style zwe-pill fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------


