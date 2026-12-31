# zwe-tooltip



<!-- Auto Generated Below -->


## Overview

A short text about the element inside it, which shows on hover and on keyboard focus. Escape hides it, but a click doesn't.
On touch screens, it shows on a tap on an icon or a text, and when people touch and hold a button.

Only use it for something that needs an explanation or a link to the documentation, and put it on an icon next to
that. Buttons, links and fields that explain themselves need no tooltip, and on touch screens few people find one
on a button. Form elements have a `tooltip` of their own, for an icon next to their label.

Screen readers get the text as the description of that element, or as its name if it has none, such as a button
with only an icon. The keyboard can also reach an icon or a text with a tooltip.

## Properties

| Property    | Attribute   | Description                                                                                                                                                                                                                                                                                                                                                                         | Type                                                                                                                                                                | Default |
| ----------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| `content`   | `content`   | What the tooltip says: a text, or simple HTML such as links, bold words and lists. Without it, there is no tooltip. Classes of the page work in it. Tags, attributes and styles that are not safe are left out.  Escape anything that a user typed, at least each `&` and `<`. Without that, a part of the text can disappear, and it could use your classes or link to a bad site. | `string`                                                                                                                                                            | `''`    |
| `delay`     | `delay`     | How many milliseconds the pointer has to stay on the element before the tooltip shows.                                                                                                                                                                                                                                                                                              | `number`                                                                                                                                                            | `500`   |
| `distance`  | `distance`  | How many pixels there are between the element and the tooltip. With a negative number, the tooltip overlaps the element, but only on the side of `placement`. If it moves to another side, the default distance is used instead.                                                                                                                                                    | `number`                                                                                                                                                            | `6`     |
| `placement` | `placement` | Where it shows: `top`, `bottom`, `start` or `end`, in the middle of that side. To line up the edges instead, add the edge: `top-start`, `top-end`, `bottom-start`, `bottom-end`, `start-top`, `start-bottom`, `end-top` or `end-bottom`. It moves to another side when there is no room.                                                                                            | `"bottom" \| "bottom-end" \| "bottom-start" \| "end" \| "end-bottom" \| "end-top" \| "start" \| "start-bottom" \| "start-top" \| "top" \| "top-end" \| "top-start"` | `'top'` |


## Slots

| Slot     | Description                                                                     |
| -------- | ------------------------------------------------------------------------------- |
|          | The one element that the tooltip is about, such as a button, an icon or a text. |
| `"html"` |                                                                                 |


## Shadow Parts

| Part        | Description            |
| ----------- | ---------------------- |
| `"tooltip"` | The box with the text. |


## CSS Custom Properties

| Name                       | Description                                                                        |
| -------------------------- | ---------------------------------------------------------------------------------- |
| `--zwe-tooltip-background` | Background of the box. The text color of the theme by default.                     |
| `--zwe-tooltip-color`      | Text color. The background of the theme by default.                                |
| `--zwe-tooltip-width`      | Largest width of the box, `20rem` by default. It never gets wider than the screen. |


## Dependencies

### Depends on

- [zwe-icon](../icon)

### Graph
```mermaid
graph TD;
  zwe-tooltip --> zwe-icon
  style zwe-tooltip fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------


