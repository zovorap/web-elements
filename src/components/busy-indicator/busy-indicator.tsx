import { Component, Host, Prop, State, Watch, h } from '@stencil/core';
import type { BusyPlacement, BusyType } from '@models/busy-indicator.model';

/** What screen readers announce when there is no label. */
const HIDDEN_LABEL = 'Loading';

/**
 * Shows that something is loading or being saved, over a part of the page, over all of it, or in a line of text.
 * Turn it on and off with `is-busy`. Short waits show nothing, and it never just flashes.
 *
 * @part overlay - The layer over the content. Not there with `placement="inline"`.
 * @part animation - The spinner or the dots.
 * @part label - The text of `label`.
 */
@Component({
  tag: 'zwe-busy-indicator',
  styleUrl: 'busy-indicator.scss',
  shadow: true,
})
export class ZweBusyIndicator {
  /** Whether something is going on. */
  @Prop({ reflect: true }) isBusy = false;

  /** What it covers: the closest parent with a CSS `position`, the whole `page`, or nothing with `inline`. */
  @Prop() placement: BusyPlacement = 'parent';

  /** How it looks. */
  @Prop() type: BusyType = 'spinner';

  /** Text below the animation, or next to it with `inline`. Without it, screen readers announce "Loading". */
  @Prop() label = '';

  /** How many milliseconds to wait before it appears, so that short waits show nothing. */
  @Prop() delay = 500;

  /** How many milliseconds it stays at least once it has appeared, so that it doesn't flash. */
  @Prop() minDuration = 1000;

  @State() isVisible = false;

  private timer?: ReturnType<typeof setTimeout>;
  private shownAt = 0;

  connectedCallback() {
    this.update();
  }

  disconnectedCallback() {
    clearTimeout(this.timer);
  }

  /** Every change cancels the one that is still waiting, so only the latest `isBusy` counts. */
  @Watch('isBusy')
  update() {
    clearTimeout(this.timer);

    if (this.isBusy === this.isVisible) {
      return;
    }

    const wait = this.isBusy
      ? this.delay
      : this.shownAt + this.minDuration - performance.now();

    if (wait > 0) {
      this.timer = setTimeout(() => this.toggle(), wait);
    } else {
      this.toggle();
    }
  }

  render() {
    const isInline = this.placement === 'inline';

    return (
      <Host>
        {/*
          Always there, because screen readers only announce changes in a region they already know.
          Not role="status", because browsers leave that out of the name of a button around it.
        */}
        <span class="status" aria-live="polite">
          {this.isVisible && (this.label || HIDDEN_LABEL)}
        </span>

        {this.isVisible && (
          <span
            part={isInline ? undefined : 'overlay'}
            class={`box --${this.placement}`}
            aria-hidden="true"
          >
            {this.type === 'dots' ? (
              <span part="animation" class="animation --dots">
                <span></span>
                <span></span>
                <span></span>
              </span>
            ) : (
              <span part="animation" class="animation --spinner">
                <zwe-icon name="loader-circle"></zwe-icon>
                <zwe-icon class="inner" name="loader-circle"></zwe-icon>
              </span>
            )}

            {this.label && <span part="label">{this.label}</span>}
          </span>
        )}
      </Host>
    );
  }

  private toggle() {
    this.isVisible = this.isBusy;
    this.shownAt = performance.now();
  }
}
