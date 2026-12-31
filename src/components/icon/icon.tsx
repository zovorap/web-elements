import { Component, Prop, h } from '@stencil/core';
import { icons } from '@constants/icon.const';
import type { IconName, SolidIcon } from '@models/icon.model';

/**
 * An icon that takes its color and size from the text around it. Change them with `color` and `font-size`,
 * and the line thickness with `stroke-width`.
 */
@Component({ tag: 'zwe-icon', styleUrl: 'icon.scss', shadow: true })
export class ZweIcon {
  /** Which icon to show. The names of the solid ones end with `-solid`. An unknown name shows nothing. */
  @Prop() name!: IconName;

  /** What screen readers announce. Leave it out when the icon only decorates text or a labelled button. */
  @Prop() label = '';

  render() {
    const icon: string | SolidIcon | undefined = icons[this.name];

    return (
      <svg
        viewBox="0 0 24 24"
        role={this.label ? 'img' : undefined}
        aria-label={this.label || undefined}
        aria-hidden={this.label ? undefined : 'true'}
      >
        {typeof icon === 'object' ? this.renderSolid(icon) : <path d={icon} />}
      </svg>
    );
  }
  private renderSolid({ shape, line, sign }: SolidIcon) {
    return [
      <g mask={sign && 'url(#sign)'}>
        <path class="shape" d={shape} />
        {line && <path d={line} />}
      </g>,
      // Only what is white in a mask stays visible.
      sign && (
        <mask
          id="sign"
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="24"
          height="24"
        >
          <rect width="24" height="24" fill="white" stroke="none" />
          <path d={sign} fill="none" stroke="black" />
        </mask>
      ),
    ];
  }
}
