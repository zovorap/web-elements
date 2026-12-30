import {
  Component,
  Element,
  Host,
  Listen,
  Prop,
  Watch,
  h,
} from '@stencil/core';
import type { HeadingLevel, ToggleDetail } from '@models/accordion.model';

const ITEM_TAG = 'zwe-accordion-item';

/**
 * Groups accordion items, so that opening one closes the others and arrow keys move between them.
 *
 * @slot - One or more `zwe-accordion-item` elements.
 */
@Component({ tag: 'zwe-accordion', styleUrl: 'accordion.scss', shadow: true })
export class ZweAccordion {
  @Element() el!: HTMLElement;

  /** Lets several items stay open at the same time. */
  @Prop({ reflect: true }) isMultiple = false;

  /** Heading level given to every item, from 2 to 6. Pick the one that fits your page outline. */
  @Prop() headingLevel: HeadingLevel = 3;

  @Watch('isMultiple')
  @Watch('headingLevel')
  sync() {
    const items = this.items();

    for (const item of items) {
      item.headingLevel = this.headingLevel;
    }

    if (!this.isMultiple) {
      for (const item of items.filter(item => item.isOpen).slice(1)) {
        item.isOpen = false;
      }
    }
  }

  @Listen('zweToggle')
  onToggle(event: CustomEvent<ToggleDetail>) {
    const items = this.items();
    const target = event.target as HTMLZweAccordionItemElement;

    // Toggles from a nested accordion bubble through here too.
    if (this.isMultiple || !event.detail.isOpen || !items.includes(target)) {
      return;
    }

    for (const item of items) {
      if (item !== target) {
        item.isOpen = false;
      }
    }
  }

  @Listen('keydown')
  onKeyDown(event: KeyboardEvent) {
    if (
      event.defaultPrevented ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey
    ) {
      return;
    }

    // Only react on an item's own button, never on fields or links inside a panel.
    const origin = event.composedPath()[0] as HTMLElement;
    const items = this.items().filter(item => !item.isDisabled);
    const index = items.findIndex(
      item => item === event.target && item.shadowRoot?.contains(origin),
    );

    if (index < 0) {
      return;
    }

    const next = {
      ArrowDown: (index + 1) % items.length,
      ArrowUp: (index - 1 + items.length) % items.length,
      Home: 0,
      End: items.length - 1,
    }[event.key];

    if (next === undefined) {
      return;
    }

    event.preventDefault();
    items[next].focus();
  }

  render() {
    return (
      <Host>
        <slot onSlotchange={() => this.sync()}></slot>
      </Host>
    );
  }

  private items() {
    return Array.from(this.el.children).filter(
      (child): child is HTMLZweAccordionItemElement =>
        child.localName === ITEM_TAG,
    );
  }
}
