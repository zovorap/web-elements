import {
  Component,
  Event,
  type EventEmitter,
  Host,
  Prop,
  Watch,
  h,
} from '@stencil/core';
import type {
  HeadingLevel,
  ToggleDetail,
} from '@components/accordion/accordion.model';

/**
 * A heading that shows or hides its content. Use it inside `zwe-accordion`, or on its own.
 *
 * @slot - The content that is shown when the item is open.
 * @slot heading - Rich heading content. Replaces the `heading` property. Keep links and buttons out of it.
 * @part button - The button that opens and closes the item.
 * @part icon - The arrow at the end of the heading.
 * @part content - The box around the content.
 */
@Component({
  tag: 'zwe-accordion-item',
  styleUrl: 'accordion-item.scss',
  shadow: { delegatesFocus: true },
})
export class ZweAccordionItem {
  /** Heading text. */
  @Prop() heading = '';

  /** Whether the content is visible. */
  @Prop({ reflect: true, mutable: true }) isOpen = false;

  /** Stops people from opening or closing the item. It can still be changed from code. */
  @Prop({ reflect: true }) isDisabled = false;

  /** Heading level, from 2 to 6. Inside `zwe-accordion`, the parent sets this. */
  @Prop() headingLevel: HeadingLevel = 3;

  /** Fires after the item opens or closes, whether by a person or from code. */
  @Event({ cancelable: false }) zweToggle!: EventEmitter<ToggleDetail>;

  @Watch('isOpen')
  onOpenChange(isOpen: boolean) {
    this.zweToggle.emit({ isOpen });
  }

  render() {
    const Heading = `h${Math.min(6, Math.max(2, Math.round(this.headingLevel) || 3))}`;

    return (
      <Host>
        <Heading class="heading">
          <button
            id="button"
            part="button"
            type="button"
            aria-expanded={String(this.isOpen)}
            aria-controls="panel"
            disabled={this.isDisabled}
            onClick={() => (this.isOpen = !this.isOpen)}
          >
            <span class="label">
              <slot name="heading">{this.heading}</slot>
            </span>

            <zwe-icon part="icon" class="icon" name="chevron-down"></zwe-icon>
          </button>
        </Heading>

        {/* biome-ignore lint/a11y/useSemanticElements: a div with this role reads the same as a section */}
        <div id="panel" class="panel" role="region" aria-labelledby="button">
          <div class="clip">
            <div part="content" class="content">
              <slot></slot>
            </div>
          </div>
        </div>
      </Host>
    );
  }
}
