import { Component, Prop, h } from '@stencil/core';
import type { IconName } from '@models/icon.model';
import type { PillType } from '@models/pill.model';

/**
 * A word or a number in a small round box, such as a status or a count. It only shows something: people can't click it.
 *
 * @slot - The text. Keep it to one or two words, because it stays on one line and is cut off when there is no room.
 * @part pill - The box.
 * @part icon - The icon before the text.
 * @part text - The text.
 */
@Component({ tag: 'zwe-pill', styleUrl: 'pill.scss', shadow: true })
export class ZwePill {
  /** What it means. Sets the color, which is not announced, so the text has to say it too. */
  @Prop({ reflect: true }) type: PillType = 'neutral';

  /** An icon before the text. */
  @Prop() icon?: IconName;

  render() {
    return (
      <span part="pill" class={`pill --${this.type}`}>
        {this.icon && (
          <zwe-icon part="icon" class="icon" name={this.icon}></zwe-icon>
        )}

        <span part="text" class="text">
          <slot></slot>
        </span>
      </span>
    );
  }
}
