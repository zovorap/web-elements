# zwe-tab



<!-- Auto Generated Below -->


## Overview

One tab of `zwe-tabs`, with its content. The parent shows its label in the bar, so it does nothing without one.

## Properties

| Property     | Attribute     | Description                                                                                                                  | Type                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Default     |
| ------------ | ------------- | ---------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `badge`      | `badge`       | A short text after the label, such as a number of items.                                                                     | `string \| undefined`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | `undefined` |
| `icon`       | `icon`        | An icon before the label.                                                                                                    | `"arrow-down" \| "arrow-left" \| "arrow-right" \| "arrow-up" \| "calendar" \| "calendar-solid" \| "check" \| "chevron-down" \| "chevron-left" \| "chevron-right" \| "chevron-up" \| "chevrons-up-down" \| "circle-alert" \| "circle-alert-solid" \| "circle-check" \| "circle-check-solid" \| "circle-question-mark" \| "circle-question-mark-solid" \| "circle-x" \| "circle-x-solid" \| "clock" \| "clock-solid" \| "copy" \| "copy-solid" \| "download" \| "ellipsis" \| "ellipsis-vertical" \| "external-link" \| "eye" \| "eye-off" \| "eye-solid" \| "funnel" \| "funnel-solid" \| "house" \| "house-solid" \| "info" \| "info-solid" \| "loader-circle" \| "lock" \| "lock-solid" \| "mail" \| "mail-solid" \| "menu" \| "minus" \| "pencil" \| "pencil-solid" \| "plus" \| "search" \| "settings" \| "settings-solid" \| "star" \| "star-solid" \| "trash" \| "trash-solid" \| "triangle-alert" \| "triangle-alert-solid" \| "upload" \| "user" \| "user-solid" \| "web-elements" \| "x" \| undefined` | `undefined` |
| `isDisabled` | `is-disabled` | Stops people from opening the tab. It can still be opened from code.                                                         | `boolean`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | `false`     |
| `label`      | `label`       | The text of the tab.                                                                                                         | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | `''`        |
| `value`      | `value`       | What the `value` of `zwe-tabs` is while this tab is open. By default the label. Set it if labels are translated or the same. | `string \| undefined`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | `undefined` |


## Slots

| Slot | Description                                                                                                                |
| ---- | -------------------------------------------------------------------------------------------------------------------------- |
|      | The content that people see while the tab is open. Leave it empty to only have a tab in the bar, for example for a router. |


## Shadow Parts

| Part      | Description                 |
| --------- | --------------------------- |
| `"panel"` | The box around the content. |


## CSS Custom Properties

| Name                       | Description                                          |
| -------------------------- | ---------------------------------------------------- |
| `--zwe-tab-focus-color`    | Color of the keyboard focus ring around the content. |
| `--zwe-tab-padding-block`  | Space above and below the content.                   |
| `--zwe-tab-padding-inline` | Space at the start and end of the content.           |


----------------------------------------------


