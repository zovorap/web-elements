# zwe-message



<!-- Auto Generated Below -->


## Overview

A message that is part of the page, for example above a form. It looks like a `zwe-toast`, but it stays in its place
and doesn't close.

## Properties

| Property  | Attribute | Description                                                                                                                                                                                                                                                                                                                                               | Type                                          | Default  |
| --------- | --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- | -------- |
| `content` | `content` | More details below the heading: a text, or simple HTML such as links, lists and headings. Classes of the page work in it. Tags, attributes and styles that are not safe are left out.  Escape anything that a user typed, at least each `&` and `<`. Without that, a part of the text can disappear, and it could use your classes or link to a bad site. | `string`                                      | `''`     |
| `heading` | `heading` | The main message, in bold.                                                                                                                                                                                                                                                                                                                                | `string`                                      | `''`     |
| `type`    | `type`    | Sets the icon and the color.                                                                                                                                                                                                                                                                                                                              | `"error" \| "info" \| "success" \| "warning"` | `'info'` |


## Slots

| Slot     | Description                                             |
| -------- | ------------------------------------------------------- |
|          | Your own elements, such as buttons. Replaces `content`. |
| `"html"` |                                                         |


## Shadow Parts

| Part        | Description                 |
| ----------- | --------------------------- |
| `"heading"` | The heading.                |
| `"icon"`    | The icon of its type.       |
| `"message"` | The box.                    |
| `"text"`    | The text below the heading. |


## CSS Custom Properties

| Name                               | Description                                                                                                         |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `--zwe-message-error-background`   | Background of an `error` message, instead of the tint.                                                              |
| `--zwe-message-error-color`        | The same for an `error` message.                                                                                    |
| `--zwe-message-info-background`    | Background of an `info` message, instead of the tint.                                                               |
| `--zwe-message-info-color`         | Color of an `info` message: its text, icon, and buttons and links inside, and a light tint of it as the background. |
| `--zwe-message-success-background` | Background of a `success` message, instead of the tint.                                                             |
| `--zwe-message-success-color`      | The same for a `success` message.                                                                                   |
| `--zwe-message-warning-background` | Background of a `warning` message, instead of the tint.                                                             |
| `--zwe-message-warning-color`      | The same for a `warning` message. Without it, the text has the text color of the page.                              |


## Dependencies

### Depends on

- [zwe-icon](../icon)

### Graph
```mermaid
graph TD;
  zwe-message --> zwe-icon
  style zwe-message fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------


