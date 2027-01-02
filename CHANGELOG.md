# Changelog

What changes for apps that use `@zovorap/web-elements`, newest version first. Until the first full version, a beta can contain breaking changes.

## 0.1.0-beta.25 (2027-01-02)

### Fixed

- **Toggles and checkboxes:** a click on the empty space after the label no longer changes them. With `label-position="start"`, the whole row still reacts.

## 0.1.0-beta.24 (2027-01-02)

### Added

- **Toggle:** `variant="small"` makes the switch smaller. The label keeps its size.

## 0.1.0-beta.23 (2027-01-02)

### Changed

- **Getting started** has one complete section for JavaScript and one for styling, which also explains how to use your own colors in light and dark.
- **Demo page:** a new page shows all colors of the library, and the reference of each element shows the default of each CSS variable: its color in light and dark, or its value.

## 0.1.0-beta.22 (2027-01-02)

### Added

- **Getting started** explains which stylesheet you need, and how to load it.

### Fixed

- **Styles:** `theme.css` and `app.css` can also be imported in the SCSS of a Stencil app, including ones with an older Stencil, such as 4.21: `@import "~@zovorap/web-elements/theme.css";`.

## 0.1.0-beta.21 (2027-01-02)

### Breaking changes

- **Resizable panels:** the keyboard skips the dividers by default, so that they never use a key that your app needs. To let people resize the panels with the keyboard, add `has-keyboard-resizing`.

### Changed

- **Resizable panels:** the background of a panel now reaches the line of the divider. For room between the panels, set `--zwe-resizable-panels-divider-size`, such as `16px`.
- **Resizable panels:** the area to grab a divider is wider than the line, and lies over the edges of the panels.

## 0.1.0-beta.0 to 0.1.0-beta.20

### Breaking changes

- **Messages, toasts, tooltips and `dialogService`** (beta.16): one `content` replaces `text` and `html`. It is always read as HTML and cleaned. `text` used to be plain text, so now escape anything that a user typed, at least each `&` and `<`.
- **Colors of checkboxes, radio buttons and toggles** (beta.9): `--zwe-checkbox-color`, `--zwe-radio-button-color` and `--zwe-toggle-color` are now `--zwe-checkbox-active-color`, `--zwe-radio-button-active-color` and `--zwe-toggle-active-color`.
- **Accordion** (beta.2): `multiple`, `open` and `disabled` are now `is-multiple`, `is-open` and `is-disabled`. In code, they are `isMultiple`, `isOpen` and `isDisabled`.

### Added

- **Form elements:** input, textarea, select, multiselect, checkbox, checkbox group, radio group, toggle, calendar and datepicker. They can show a tooltip next to their label.
- **Messages and windows:** message, toast, dialog, popover and tooltip, with `toastService` and `dialogService` to open toasts and dialogs from code.
- **Layout:** accordion, tabs and resizable panels.
- **Small parts:** icon, pill and busy indicator, and styles for buttons.
- **Styles:** a light and a dark theme that you can change with CSS variables, and optional styles for a whole app in `app.css`.

### Fixed

- Imports also work in Stencil apps, including ones with an older Stencil, such as 4.21 (beta.19).
- A divider of the resizable panels no longer takes the keyboard focus when people drag it (beta.20).
