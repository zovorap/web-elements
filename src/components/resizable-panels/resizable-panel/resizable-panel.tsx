import {
  Component,
  Event,
  type EventEmitter,
  Host,
  Prop,
  Watch,
  h,
} from '@stencil/core';
import type { Orientation } from '@models/form.model';
import { resizablePanelsLayoutService } from '@components/resizable-panels/resizable-panels-layout.service';

/**
 * One panel of `zwe-resizable-panels`. Content that doesn't fit scrolls inside it.
 *
 * @slot - The content of the panel.
 * @part content - The box around the content.
 * @part divider - The divider after the panel. The last panel has none.
 * @part handle - The handle on the divider.
 */
@Component({
  tag: 'zwe-resizable-panel',
  styleUrl: 'resizable-panel.scss',
  shadow: true,
})
export class ZweResizablePanel {
  /**
   * The width, or the height in a column. It changes when people resize the panel. A percentage such as `30%` follows
   * the room, and a size such as `300px` or `20rem` stays the same. A number without a unit is in pixels. Panels
   * without a size share what is left.
   */
  @Prop({ mutable: true, reflect: true }) size?: string;

  /** How small people can make it, such as `200px` or `25%`. */
  @Prop() minSize = '5rem';

  /** How large people can make it, such as `400px` or `50%`. */
  @Prop() maxSize?: string;

  /** What the panel is, such as “Orders”. Only for the name of the divider after it, which screen readers announce. */
  @Prop() label = '';

  /** @internal Set by the parent. */
  @Prop() flex = '1 1 0px';

  /** @internal Set by the parent. */
  @Prop() orientation: Orientation = 'row';

  /** @internal Set by the parent. */
  @Prop() isStacked = false;

  /** @internal Set by the parent. */
  @Prop() hasDivider = false;

  /** @internal Set by the parent. */
  @Prop() hasKeyboardResizing = false;

  /** @internal Set by the parent. */
  @Prop() dividerLabel = '';

  /** @internal Set by the parent. */
  @Prop() dividerNow = 0;

  /** @internal Set by the parent. */
  @Prop() dividerMin = 0;

  /** @internal Set by the parent. */
  @Prop() dividerMax = 100;

  /** @internal Tells the parent to read the properties again. */
  @Event({ bubbles: false, cancelable: false, composed: false })
  zwePanelUpdate!: EventEmitter<void>;

  componentWillLoad() {
    this.onUpdate();
  }

  @Watch('size')
  @Watch('minSize')
  @Watch('maxSize')
  @Watch('label')
  onUpdate() {
    this.zwePanelUpdate.emit();
  }

  render() {
    return (
      <Host style={this.hostStyle()}>
        <div id="content" part="content" class="content">
          <slot></slot>
        </div>

        {this.hasDivider && this.renderDivider()}
      </Host>
    );
  }

  private renderDivider() {
    const isColumn = this.orientation === 'column' || this.isStacked;
    // Otherwise it is only a line for screen readers, because they can't move it.
    const isOperable = this.hasKeyboardResizing && !this.isStacked;

    return (
      // biome-ignore lint/a11y/useSemanticElements: an <hr> can't have a handle inside
      <div
        part="divider"
        class={{
          divider: true,
          '--column': isColumn,
          '--fixed': this.isStacked,
        }}
        role="separator"
        tabindex={isOperable ? 0 : undefined}
        aria-orientation={isColumn ? 'horizontal' : 'vertical'}
        aria-label={(isOperable && this.dividerLabel.trim()) || undefined}
        aria-controls={isOperable ? 'content' : undefined}
        aria-valuenow={isOperable ? this.dividerNow : undefined}
        aria-valuemin={isOperable ? this.dividerMin : undefined}
        aria-valuemax={isOperable ? this.dividerMax : undefined}
      >
        <span part="handle" class="handle"></span>
      </div>
    );
  }

  /** On the tag itself, because a reset in the page, such as `* { padding: 0 }`, wins over the style sheet. */
  private hostStyle(): Record<string, string> {
    const isColumn = this.orientation === 'column' || this.isStacked;
    const gap = this.hasDivider ? 'var(--divider-size)' : '0px';

    // The divider is in the padding, so that it doesn't count as a part of the size.
    const box = {
      boxSizing: 'content-box',
      [isColumn ? 'paddingBlockEnd' : 'paddingInlineEnd']: gap,
    };

    if (this.isStacked) {
      return box;
    }

    const min = resizablePanelsLayoutService.toCss(this.minSize) ?? '0px';
    const max = resizablePanelsLayoutService.toCss(this.maxSize) ?? 'none';

    return {
      ...box,
      flex: this.flex,
      [isColumn ? 'minBlockSize' : 'minInlineSize']: min,
      [isColumn ? 'maxBlockSize' : 'maxInlineSize']: max,
    };
  }
}
