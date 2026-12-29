# zwe-accordion-item



<!-- Auto Generated Below -->


## Overview

A heading that shows or hides its content. Use it inside `zwe-accordion`, or on its own.

## Properties

| Property       | Attribute       | Description                                                                       | Type                    | Default |
| -------------- | --------------- | --------------------------------------------------------------------------------- | ----------------------- | ------- |
| `heading`      | `heading`       | Heading text.                                                                     | `string`                | `''`    |
| `headingLevel` | `heading-level` | Heading level, from 2 to 6. Inside `zwe-accordion`, the parent sets this.         | `2 \| 3 \| 4 \| 5 \| 6` | `3`     |
| `isDisabled`   | `is-disabled`   | Stops people from opening or closing the item. It can still be changed from code. | `boolean`               | `false` |
| `isOpen`       | `is-open`       | Whether the content is visible.                                                   | `boolean`               | `false` |


## Events

| Event       | Description                                                             | Type                                |
| ----------- | ----------------------------------------------------------------------- | ----------------------------------- |
| `zweToggle` | Fires after the item opens or closes, whether by a person or from code. | `CustomEvent<{ isOpen: boolean; }>` |


## Slots

| Slot        | Description                                                                              |
| ----------- | ---------------------------------------------------------------------------------------- |
|             | The content that is shown when the item is open.                                         |
| `"heading"` | Rich heading content. Replaces the `heading` property. Keep links and buttons out of it. |


## Shadow Parts

| Part        | Description                                |
| ----------- | ------------------------------------------ |
| `"button"`  | The button that opens and closes the item. |
| `"content"` | The box around the content.                |
| `"icon"`    | The arrow at the end of the heading.       |


## CSS Custom Properties

| Name                               | Description                                            |
| ---------------------------------- | ------------------------------------------------------ |
| `--zwe-accordion-border-color`     | Color of the lines between items.                      |
| `--zwe-accordion-duration`         | Length of the open and close animation.                |
| `--zwe-accordion-focus-color`      | Color of the keyboard focus ring.                      |
| `--zwe-accordion-hover-background` | Heading background while hovered.                      |
| `--zwe-accordion-icon-color`       | Color of the arrow.                                    |
| `--zwe-accordion-padding-block`    | Space above and below the heading.                     |
| `--zwe-accordion-padding-inline`   | Space at the start and end of the heading and content. |


## Dependencies

### Depends on

- [zwe-icon](../../icon)

### Graph
```mermaid
graph TD;
  zwe-accordion-item --> zwe-icon
  style zwe-accordion-item fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------


