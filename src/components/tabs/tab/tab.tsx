import {
  Component,
  Element,
  Event,
  type EventEmitter,
  Host,
  Prop,
  State,
  Watch,
  h,
} from '@stencil/core';
import type { IconName } from '@models/icon.model';

/**
 * One tab of `zwe-tabs`, with its content. The parent shows its label in the bar, so it does nothing without one.
 *
 * @slot - The content that people see while the tab is open. Leave it empty to only have a tab in the bar, for example for a router.
 * @part panel - The box around the content.
 */
@Component({ tag: 'zwe-tab', styleUrl: 'tab.scss', shadow: true })
export class ZweTab {
  @Element() el!: HTMLElement;

  /** The text of the tab. */
  @Prop() label = '';

  /** What the `value` of `zwe-tabs` is while this tab is open. By default the label. Set it if labels are translated or the same. */
  @Prop() value?: string;

  /** An icon before the label. */
  @Prop() icon?: IconName;

  /** A short text after the label, such as a number of items. */
  @Prop() badge?: string;

  /** Stops people from opening the tab. It can still be opened from code. */
  @Prop({ reflect: true }) isDisabled = false;

  /** @internal Set by the parent. */
  @Prop() isActive = false;

  /** Whether there is nothing to show, so that an empty box takes no room and the Tab key skips it. */
  @State() isEmpty = false;

  /** @internal Tells the parent to read the properties again. */
  @Event({ bubbles: false, cancelable: false, composed: false })
  zweTabUpdate!: EventEmitter<void>;

  componentWillLoad() {
    this.checkContent();
    this.onUpdate();
  }

  @Watch('label')
  @Watch('value')
  @Watch('icon')
  @Watch('badge')
  @Watch('isDisabled')
  onUpdate() {
    this.zweTabUpdate.emit();
  }

  render() {
    return (
      <Host>
        {/* In the tab order, as in the standard pattern, so that the Tab key goes from a tab to its content. */}
        <div
          part="panel"
          class="panel"
          role="tabpanel"
          tabindex={0}
          aria-label={this.label || undefined}
          hidden={!this.isActive || this.isEmpty}
        >
          <slot onSlotchange={() => this.checkContent()}></slot>
        </div>
      </Host>
    );
  }

  private checkContent() {
    this.isEmpty = !Array.from(this.el.childNodes).some(
      node =>
        node.nodeType === Node.ELEMENT_NODE ||
        (node.nodeType === Node.TEXT_NODE && !!node.textContent?.trim()),
    );
  }
}
