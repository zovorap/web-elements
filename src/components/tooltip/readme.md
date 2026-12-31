# zwe-tooltip



<!-- Auto Generated Below -->


## Overview

A short text about the element inside it, which shows on hover and on keyboard focus. Escape hides it, but a click doesn't.
On touch screens, it shows on a tap on an icon or a text, and when people touch and hold a button.

Only use it for something that needs an explanation or a link to the documentation, and put it on an icon next to
that. Buttons, links and fields that explain themselves need no tooltip, and on touch screens few people find one
on a button. The tooltip of a field goes on an icon in its label.

Screen readers get the text as the description of that element, or as its name if it has none, such as a button
with only an icon. The keyboard can also reach an icon or a text with a tooltip.

## Properties

| Property    | Attribute   | Description                                                                                                                                                                                                                                                                                                        | Type                                                                                                                                                                | Default |
| ----------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| `delay`     | `delay`     | How many milliseconds the pointer has to stay on the element before the tooltip shows.                                                                                                                                                                                                                             | `number`                                                                                                                                                            | `500`   |
| `distance`  | `distance`  | How many pixels there are between the element and the tooltip. With a negative number, the tooltip overlaps the element, but only on the side of `placement`. If it moves to another side, the default distance is used instead.                                                                                   | `number`                                                                                                                                                            | `6`     |
| `html`      | `html`      | The same as `text`, but with simple HTML, such as links, bold words and lists. Shown instead of `text`. Classes of the page work in it. Tags, attributes and styles that are not safe are left out.  Use `text` for anything that a user typed: in `html`, it could still use your classes and link to a bad site. | `string`                                                                                                                                                            | `''`    |
| `placement` | `placement` | Where it shows: `top`, `bottom`, `start` or `end`, in the middle of that side. To line up the edges instead, add the edge: `top-start`, `top-end`, `bottom-start`, `bottom-end`, `start-top`, `start-bottom`, `end-top` or `end-bottom`. It moves to another side when there is no room.                           | `"bottom" \| "bottom-end" \| "bottom-start" \| "end" \| "end-bottom" \| "end-top" \| "start" \| "start-bottom" \| "start-top" \| "top" \| "top-end" \| "top-start"` | `'top'` |
| `text`      | `text`      | The text to show, as plain text. Without it, there is no tooltip.                                                                                                                                                                                                                                                  | `string`                                                                                                                                                            | `''`    |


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


----------------------------------------------


