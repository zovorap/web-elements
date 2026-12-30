# zwe-toast



<!-- Auto Generated Below -->


## Overview

Short messages in a corner of the screen, on top of everything else. `toastService` adds this element to the
page by itself, so most pages don't need the tag. A tag on the page only shows what its own `show` method gets.

A bar shows how much time is left, if the message closes by itself. The countdown of all messages waits while
the pointer or the keyboard focus is on one of them.

With several of these elements on a page, their messages make room for each other.

## Properties

| Property     | Attribute     | Description                                                                                                          | Type                                                                                              | Default           |
| ------------ | ------------- | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ----------------- |
| `closeLabel` | `close-label` | What screen readers call the close button.                                                                           | `string`                                                                                          | `'Close'`         |
| `label`      | `label`       | What screen readers call the area with the messages.                                                                 | `string`                                                                                          | `'Notifications'` |
| `position`   | `position`    | The edge or corner of the screen for messages that don't set their own. On a narrow screen they take the full width. | `"bottom-center" \| "bottom-left" \| "bottom-right" \| "top-center" \| "top-left" \| "top-right"` | `'top-right'`     |


## Events

| Event      | Description                                                                 | Type                                                     |
| ---------- | --------------------------------------------------------------------------- | -------------------------------------------------------- |
| `zweClose` | Fires when a message closes, with its id and the reason. It doesn't bubble. | `CustomEvent<{ id: string; reason: ToastCloseReason; }>` |


## Methods

### `close(id?: string) => Promise<void>`

Closes the message with this id, or all messages without one.

#### Parameters

| Name | Type                  | Description |
| ---- | --------------------- | ----------- |
| `id` | `string \| undefined` |             |

#### Returns

Type: `Promise<void>`



### `show(options: ToastOptions) => Promise<string>`

Shows a message. Returns its id, for the `close` method.

#### Parameters

| Name      | Type                                                                                                                                                                                                                       | Description |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `options` | `{ title: string; text?: string \| undefined; html?: string \| undefined; type?: MessageType \| undefined; actions?: ToastAction[] \| undefined; duration?: number \| undefined; position?: ToastPosition \| undefined; }` |             |

#### Returns

Type: `Promise<string>`




## Shadow Parts

| Part         | Description                                      |
| ------------ | ------------------------------------------------ |
| `"action"`   | A button from `actions`.                         |
| `"close"`    | The close button.                                |
| `"icon"`     | The icon of its type.                            |
| `"progress"` | The bar that shows how much time is left.        |
| `"text"`     | The text below the title, from `text` or `html`. |
| `"title"`    | The title.                                       |
| `"toast"`    | The box of a message.                            |


## CSS Custom Properties

| Name                             | Description                                                                                                 |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `--zwe-toast-error-background`   | Background of an `error` message, instead of the tint.                                                      |
| `--zwe-toast-error-color`        | The same for an `error` message.                                                                            |
| `--zwe-toast-info-background`    | Background of an `info` message, instead of the tint.                                                       |
| `--zwe-toast-info-color`         | Color of an `info` message: its text, icon, buttons and time bar, and a light tint of it as the background. |
| `--zwe-toast-success-background` | Background of a `success` message, instead of the tint.                                                     |
| `--zwe-toast-success-color`      | The same for a `success` message.                                                                           |
| `--zwe-toast-warning-background` | Background of a `warning` message, instead of the tint.                                                     |
| `--zwe-toast-warning-color`      | The same for a `warning` message. Without it, the text has the text color of the page.                      |
| `--zwe-toast-width`              | Largest width of a message, `22rem` by default.                                                             |


## Dependencies

### Depends on

- [zwe-icon](../icon)

### Graph
```mermaid
graph TD;
  zwe-toast --> zwe-icon
  style zwe-toast fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------


