import { Component, Host, Prop, h } from '@stencil/core';
import type { ButtonShape } from '@models/button-group.model';

/**
 * One of the options of a `zwe-radio-group`. The group handles clicks, keys and the form,
 * so a radio button does nothing without one.
 *
 * @slot - Rich label content. Replaces the `label` property. Keep links and buttons out of it.
 * @part box - The circle, or the whole surface of a button.
 * @part mark - The dot in the circle.
 * @part label - The label next to the circle.
 */
@Component({
  tag: 'zwe-radio-button',
  styleUrl: 'radio-button.scss',
  shadow: { delegatesFocus: true },
})
export class ZweRadioButton {
  /** Label text. */
  @Prop() label = '';

  /** What the group's value becomes when this option is chosen. Every option needs its own. */
  @Prop() value = 'on';

  /** Whether this option is chosen. Setting the group's `value` does the same. */
  @Prop({ reflect: true }) isChecked = false;

  /** Stops people from choosing this option. */
  @Prop({ reflect: true }) isDisabled = false;

  /** @internal Set by the group. */
  @Prop() isGroupDisabled = false;

  /** @internal Set by the group. The Tab key only stops at one option of a group. */
  @Prop() isTabStop = false;

  /** @internal Set by the group when it shows its options as buttons. */
  @Prop() buttonShape?: ButtonShape;

  /** @internal Set by the group. */
  @Prop() isSmallButton = false;

  render() {
    const isOff = this.isDisabled || this.isGroupDisabled;

    return (
      <Host>
        {/* biome-ignore lint/a11y/useSemanticElements: browsers don't group inputs across shadow roots */}
        {/* biome-ignore lint/a11y/useFocusableInteractive: only a disabled option has no tabindex */}
        <span
          class={{
            choice: true,
            '--disabled': isOff,
            '--button': !!this.buttonShape,
            [`--${this.buttonShape}`]: !!this.buttonShape,
            '--small': !!this.buttonShape && this.isSmallButton,
            '--checked': !!this.buttonShape && this.isChecked,
          }}
          role="radio"
          aria-checked={String(this.isChecked)}
          aria-disabled={isOff ? 'true' : undefined}
          // Keeps the name when a page hides the label with ::part(label).
          aria-label={this.label || undefined}
          tabindex={isOff ? undefined : this.isTabStop ? 0 : -1}
        >
          <span class="control">
            <span part="box" class="box"></span>

            <span part="mark" class="mark"></span>
          </span>

          <span part="label" class="label">
            <slot>{this.label}</slot>
          </span>
        </span>
      </Host>
    );
  }
}
