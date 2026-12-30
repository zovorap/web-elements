import { Component, Prop, h } from '@stencil/core';
import { icons } from '@constants/icon.const';
import type { IconName } from '@models/icon.model';

/**
 * An icon that takes its color and size from the text around it. Change them with `color` and `font-size`,
 * and the line thickness with `stroke-width`.
 */
@Component({ tag: 'zwe-icon', styleUrl: 'icon.scss', shadow: true })
export class ZweIcon {
  /** Which icon to show. An unknown name shows nothing. */
  @Prop() name!: IconName;

  /** What screen readers announce. Leave it out when the icon only decorates text or a labelled button. */
  @Prop() label = '';

  render() {
    return (
      <svg
        viewBox="0 0 24 24"
        role={this.label ? 'img' : undefined}
        aria-label={this.label || undefined}
        aria-hidden={this.label ? undefined : 'true'}
      >
        <path d={icons[this.name]} />
      </svg>
    );
  }
}
