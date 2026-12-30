# zwe-tabs



<!-- Auto Generated Below -->


## Overview

Shows one of several sections at a time, with a bar of tabs to switch between them.
Tabs that don't fit next to each other move to a menu at the end of the bar. The open tab always stays in the bar.

## Properties

| Property    | Attribute    | Description                                                                                               | Type                   | Default                |
| ----------- | ------------ | --------------------------------------------------------------------------------------------------------- | ---------------------- | ---------------------- |
| `label`     | `label`      | What screen readers call the tabs together. It is not visible.                                            | `string`               | `''`                   |
| `menuLabel` | `menu-label` | What screen readers call that button and its menu. Start it with the text of the button.                  | `string`               | `'+{count} more tabs'` |
| `moreLabel` | `more-label` | The text of the button that opens the menu with the tabs that don't fit. `{count}` is how many there are. | `string`               | `'+{count} more'`      |
| `value`     | `value`      | The `value` of the open tab. Starts with the first tab that is not disabled.                              | `string \| undefined`  | `undefined`            |
| `variant`   | `variant`    | How the bar looks. Small tabs suit a part of a page, such as a card or a filter.                          | `"default" \| "small"` | `'default'`            |


## Events

| Event       | Description                                                                              | Type                              |
| ----------- | ---------------------------------------------------------------------------------------- | --------------------------------- |
| `zweChange` | Fires after a person opens another tab, not after a change from code. It doesn't bubble. | `CustomEvent<{ value: string; }>` |


## Slots

| Slot    | Description                                                                                 |
| ------- | ------------------------------------------------------------------------------------------- |
|         | One or more `zwe-tab` elements.                                                             |
| `"end"` | Other content at the end of the bar, such as a button. It gets its room before the tabs do. |


## Shadow Parts

| Part           | Description                                                  |
| -------------- | ------------------------------------------------------------ |
| `"active-tab"` | The open tab, which is also a `tab`.                         |
| `"badge"`      | The short text after a label.                                |
| `"bar"`        | The line with the tabs and the `end` slot.                   |
| `"end"`        | The box around the `end` slot.                               |
| `"menu"`       | The menu with the tabs that don't fit.                       |
| `"more"`       | The button that opens the menu with the tabs that don't fit. |
| `"option"`     | A tab in the menu.                                           |
| `"tab"`        | A tab in the bar.                                            |


## CSS Custom Properties

| Name                             | Description                                                         |
| -------------------------------- | ------------------------------------------------------------------- |
| `--zwe-tabs-active-background`   | Background of the open tab.                                         |
| `--zwe-tabs-active-border-color` | Color of the line below the open tab.                               |
| `--zwe-tabs-active-color`        | Color of the open tab. Its line and its light background follow it. |
| `--zwe-tabs-border-color`        | Color of the line below the bar.                                    |
| `--zwe-tabs-focus-color`         | Color of the keyboard focus ring.                                   |
| `--zwe-tabs-hover-background`    | Background of a tab while hovered.                                  |
| `--zwe-tabs-padding-block`       | Space above and below the label of a tab.                           |
| `--zwe-tabs-padding-inline`      | Space at the start and end of a tab.                                |


## Dependencies

### Depends on

- [zwe-icon](../icon)

### Graph
```mermaid
graph TD;
  zwe-tabs --> zwe-icon
  style zwe-tabs fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------


