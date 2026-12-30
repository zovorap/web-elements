import {
  Component,
  Element,
  Event,
  type EventEmitter,
  Host,
  Listen,
  Prop,
  State,
  Watch,
  h,
} from '@stencil/core';
import type { TabsChangeDetail, TabsVariant } from '@models/tabs.model';
import { dropdownService } from '@services/dropdown.service';
import {
  DropdownMenu,
  indexAfterKey,
  indexOfText,
  isMovingKey,
  scrollToActive,
} from '@components/_internal/dropdown/dropdown';
import { tabsLayoutService } from './tabs-layout.service';

const TAB_TAG = 'zwe-tab';
const END_SLOT = 'end';

const HIDDEN = '--hidden';
const CUT_OFF = '--cut-off';

/** The text of the button next to a tab that is cut off. */
const SHORT_LABEL = '+{count}';

const withCount = (text: string, count: number | string) =>
  text.replaceAll('{count}', count.toLocaleString());

type Tab = HTMLZweTabElement;

// A tab can still be a plain tag when its script loads after the one of its parent.
const labelOf = (tab: Tab) => tab.label ?? tab.getAttribute('label') ?? '';

const getValue = (tab: Tab) =>
  tab.value ?? tab.getAttribute('value') ?? labelOf(tab);

const isDisabled = (tab: Tab) =>
  tab.isDisabled ?? tab.hasAttribute('is-disabled');

const firstEnabled = (tabs: Tab[]) =>
  tabs.find(tab => !isDisabled(tab)) ?? tabs[0];

/**
 * Shows one of several sections at a time, with a bar of tabs to switch between them.
 * Tabs that don't fit next to each other move to a menu at the end of the bar. The open tab always stays in the bar.
 *
 * @slot - One or more `zwe-tab` elements.
 * @slot end - Other content at the end of the bar, such as a button. It gets its room before the tabs do.
 * @part bar - The line with the tabs and the `end` slot.
 * @part tab - A tab in the bar.
 * @part active-tab - The open tab, which is also a `tab`.
 * @part badge - The short text after a label.
 * @part more - The button that opens the menu with the tabs that don't fit.
 * @part menu - The menu with the tabs that don't fit.
 * @part option - A tab in the menu.
 * @part end - The box around the `end` slot.
 */
@Component({ tag: 'zwe-tabs', styleUrl: 'tabs.scss', shadow: true })
export class ZweTabs {
  @Element() el!: HTMLElement;

  /** The `value` of the open tab. Starts with the first tab that is not disabled. */
  @Prop({ mutable: true }) value?: string;

  /** How the bar looks. Small tabs suit a part of a page, such as a card or a filter. */
  @Prop() variant: TabsVariant = 'default';

  /** What screen readers call the tabs together. It is not visible. */
  @Prop() label = '';

  /** The text of the button that opens the menu with the tabs that don't fit. `{count}` is how many there are. */
  @Prop() moreLabel = '+{count} more';

  /** What screen readers call that button and its menu. Start it with the text of the button. */
  @Prop() menuLabel = '+{count} more tabs';

  @State() tabs: Tab[] = [];

  @State() isOpen = false;

  /** The line in the menu that the keyboard or the pointer is at, or -1. */
  @State() activeIndex = -1;

  @State() hasEnd = false;

  /** Fires after a person opens another tab, not after a change from code. It doesn't bubble. */
  @Event({ bubbles: false, cancelable: false, composed: false })
  zweChange!: EventEmitter<TabsChangeDetail>;

  private active?: Tab;
  /** The `value` that `active` was found with. Undefined if it is only shown because no tab has the `value`. */
  private activeValue?: string;
  /** The tabs that are in the menu. */
  private overflow: Tab[] = [];
  /** The tab that is at the end of the bar although earlier ones don't fit. */
  private pinned?: Tab;
  /** The room that the tabs had the last time. */
  private available?: number;
  private focused?: Element | null;
  private readonly keys = new WeakMap<Tab, number>();
  private readonly observed = new WeakSet<Element>();
  private nextKey = 0;
  private mutationObserver?: MutationObserver;
  private resizeObserver?: ResizeObserver;

  connectedCallback() {
    this.mutationObserver = new MutationObserver(changes => {
      if (changes.some(({ target }) => target.parentElement === this.el)) {
        this.update();
      }
    });

    this.mutationObserver.observe(this.el, {
      attributeFilter: ['hidden'],
      subtree: true,
    });
  }

  disconnectedCallback() {
    this.mutationObserver?.disconnect();
    this.closeMenu();
  }

  componentWillLoad() {
    this.checkEnd();
    this.update();
  }

  componentWillRender() {
    this.focused = this.el.shadowRoot?.activeElement;
  }

  componentDidRender() {
    for (const [index, button] of this.buttons().entries()) {
      // The only way to point from a shadow DOM to an element outside it. TypeScript doesn't know it yet.
      Object.assign(button, { ariaControlsElements: [this.tabs[index]] });
    }

    this.layout();
    this.observe();
    this.syncMenu();
  }

  /** Reads the tabs again, and finds the open one. */
  @Watch('value')
  update() {
    const tabs = Array.from(this.el.children).filter(
      (child): child is Tab =>
        child.localName === TAB_TAG && !(child as Tab).hidden,
    );

    if (!tabs.length) {
      // Keeps the rest, because a framework can be replacing all tabs.
      this.tabs = tabs;

      return;
    }

    const match = tabs.find(tab => getValue(tab) === this.value);
    // Nobody asked for another tab, but the open one has another value now or is gone.
    const hasLostTab =
      !match && !!this.active && this.value === this.activeValue;
    const active =
      match ?? (hasLostTab ? this.tabAfterLoss(tabs) : firstEnabled(tabs));
    const hasNewValue = hasLostTab || (this.value ?? undefined) === undefined;

    for (const tab of tabs) {
      tab.isActive = tab === active;
    }

    this.tabs = tabs;
    this.active = active;
    this.activeValue = match || hasNewValue ? getValue(active) : undefined;

    if (hasNewValue) {
      this.value = this.activeValue;
    }
  }

  @Listen('zweTabUpdate', { capture: true })
  onTabUpdate({ target }: CustomEvent<void>) {
    // Tabs inside a tab have their own parent.
    if ((target as Tab).parentElement === this.el) {
      this.update();
    }
  }

  @Listen('focusout')
  onLeave({ relatedTarget }: FocusEvent) {
    if (relatedTarget) {
      this.closeMenu();
    }
  }

  render() {
    const { active, tabs, isOpen } = this;
    const tabStop = active && !isDisabled(active) ? active : firstEnabled(tabs);

    return (
      <Host>
        <div
          part="bar"
          class={{ bar: true, '--small': this.variant === 'small' }}
        >
          {/* biome-ignore lint/a11y/noStaticElementInteractions: the handler is for the buttons inside */}
          <div class="tabs" onKeyDown={event => this.onBarKeyDown(event)}>
            <div
              class="tablist"
              role="tablist"
              aria-label={this.label || undefined}
            >
              {tabs.map((tab, index) => this.renderTab(tab, index, tabStop))}
            </div>

            <button
              id="more"
              part="more"
              class="more"
              type="button"
              aria-haspopup="menu"
              aria-expanded={String(isOpen)}
              aria-controls={isOpen ? 'list' : undefined}
              onClick={() => (isOpen ? this.closeMenu() : this.openMenu())}
            >
              {/* `layout` fills it in. By itself, a text such as "+3" would turn around in right-to-left text. */}
              <span class="more-label" dir="auto"></span>

              <zwe-icon name="chevron-down"></zwe-icon>
            </button>
          </div>

          <div part="end" class={{ end: true, '--empty': !this.hasEnd }}>
            <slot name={END_SLOT} onSlotchange={() => this.checkEnd()}></slot>
          </div>
        </div>

        <DropdownMenu
          role="menu"
          isOpen={isOpen}
          items={this.menuItems()}
          activeIndex={this.activeIndex}
          label={withCount(this.menuLabel, this.overflow.length)}
          onActivate={index => (this.activeIndex = index)}
          onChoose={index => this.choose(index)}
          onKeyDown={event => this.onMenuKeyDown(event)}
        ></DropdownMenu>

        <slot onSlotchange={() => this.update()}></slot>
      </Host>
    );
  }

  private renderTab(tab: Tab, index: number, tabStop?: Tab) {
    const isActive = tab === this.active;

    return (
      <button
        key={this.keyOf(tab)}
        part={isActive ? 'tab active-tab' : 'tab'}
        class={{ tab: true, '--active': isActive }}
        type="button"
        role="tab"
        tabindex={tab === tabStop ? 0 : -1}
        aria-selected={String(isActive)}
        // Also counts the ones in the menu.
        aria-posinset={index + 1}
        aria-setsize={this.tabs.length}
        disabled={isDisabled(tab)}
        onClick={() => this.open(tab)}
      >
        {tab.icon && <zwe-icon name={tab.icon}></zwe-icon>}

        <span class="tab-label" dir="auto">
          {labelOf(tab)}
        </span>

        {tab.badge && (
          <span part="badge" class="badge">
            {tab.badge}
          </span>
        )}
      </button>
    );
  }

  private keyOf(tab: Tab) {
    const key = this.keys.get(tab) ?? this.nextKey++;
    this.keys.set(tab, key);

    return key;
  }

  private find(selector: string) {
    return (
      this.el.shadowRoot?.querySelector<HTMLElement>(selector) ?? undefined
    );
  }

  /** In the order of `tabs`, also the ones that are hidden because they don't fit. */
  private buttons() {
    return Array.from(
      this.el.shadowRoot?.querySelectorAll<HTMLButtonElement>('.tab') ?? [],
    );
  }

  private indexOf(tab?: Tab) {
    return tab ? this.tabs.indexOf(tab) : -1;
  }

  private checkEnd() {
    this.hasEnd = !!this.el.querySelector(`:scope > [slot="${END_SLOT}"]`);
  }

  /** The tab to open when the open one is gone: the one after it, or else the one before it. */
  private tabAfterLoss(tabs: Tab[]) {
    if (this.active && tabs.includes(this.active)) {
      return this.active;
    }

    const index = this.indexOf(this.active);

    const inOrder = [
      ...this.tabs.slice(index + 1),
      ...this.tabs.slice(0, Math.max(index, 0)).reverse(),
    ];

    return (
      inOrder.find(tab => tabs.includes(tab) && !isDisabled(tab)) ??
      firstEnabled(tabs)
    );
  }

  /** Opens a tab for a person. */
  private open(tab: Tab) {
    const value = getValue(tab);

    if (isDisabled(tab) || value === this.value) {
      return;
    }

    this.value = value;
    this.zweChange.emit({ value });
  }

  private observe() {
    // Runs before the browser paints, so nobody sees the state in between.
    this.resizeObserver ??= new ResizeObserver(() => {
      this.focused = this.el.shadowRoot?.activeElement;
      this.layout();
    });

    // The room for the tabs, and each tab, because a font can load later. The `end` slot changes the room.
    for (const box of [
      this.find('.tabs'),
      this.find('.more'),
      ...this.buttons(),
    ]) {
      if (box && !this.observed.has(box)) {
        this.observed.add(box);
        this.resizeObserver.observe(box);
      }
    }
  }

  /**
   * Hides the tabs that don't fit. It changes the classes itself instead of rendering again, because that would
   * take until the next frame. Stencil leaves classes alone that it didn't set.
   */
  private layout() {
    const { tabs } = this;
    const buttons = this.buttons();
    const more = this.find('.more');
    const available = this.find('.tabs')?.getBoundingClientRect().width;

    // No width means that the element is in a hidden part of the page. The new tabs are not rendered yet if the numbers differ.
    if (!available || !more || buttons.length !== tabs.length) {
      return;
    }

    for (const button of buttons) {
      button.classList.remove(CUT_OFF);
    }

    // The number depends on what fits, and what fits on the width of the number. So this keeps room for as many digits
    // as there can be, and the tabs never switch between two states.
    const digits = String(tabs.length - 1).length;
    this.setMoreLabel(more, this.moreLabel, '8'.repeat(digits));

    const { shown, pinned, isCutOff } = tabsLayoutService.fit({
      widths: buttons.map(button => button.getBoundingClientRect().width),
      available,
      moreWidth: more.getBoundingClientRect().width,
      active: this.indexOf(this.active),
      pinned: this.indexOf(this.pinned),
    });

    const overflow = tabs.filter((_, index) => !shown.has(index));

    const hasChanged =
      overflow.length !== this.overflow.length ||
      overflow.some((tab, index) => tab !== this.overflow[index]);

    this.pinned = tabs[pinned];
    this.overflow = overflow;

    // The menu would stay behind when the button moves.
    if ((hasChanged || available !== this.available) && this.isOpen) {
      this.closeMenu();
      this.focused = this.el.shadowRoot?.activeElement;
    }

    this.available = available;

    for (const [index, button] of buttons.entries()) {
      button.classList.toggle(HIDDEN, !shown.has(index));
      button.classList.toggle(CUT_OFF, isCutOff && shown.has(index));
    }

    more.classList.toggle(HIDDEN, !overflow.length);
    this.setMoreLabel(
      more,
      isCutOff ? SHORT_LABEL : this.moreLabel,
      overflow.length,
    );
    this.keepFocus();
  }

  private setMoreLabel(
    more: HTMLElement,
    text: string,
    count: number | string,
  ) {
    const label = more.querySelector('.more-label');

    if (label) {
      label.textContent = count ? withCount(text, count) : '';
    }

    more.setAttribute('aria-label', withCount(this.menuLabel, count));
  }

  /** Moves the focus to the open tab if the button that had it is gone. */
  private keepFocus() {
    const { focused } = this;
    this.focused = undefined;

    if (
      focused &&
      (!focused.isConnected || focused.classList.contains(HIDDEN))
    ) {
      this.activeButton()?.focus({ preventScroll: true });
    }
  }

  private activeButton() {
    return this.buttons()[this.indexOf(this.active)];
  }

  private onBarKeyDown(event: KeyboardEvent) {
    const { key } = event;

    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }

    const more = this.find('.more');
    const isOnMore = event.target === more;

    if (isOnMore && (key === 'ArrowDown' || key === 'ArrowUp')) {
      event.preventDefault();
      this.openMenu(key === 'ArrowUp' ? 'End' : 'Home');

      return;
    }

    const enabled = this.buttons().filter(
      button => !button.disabled && !button.classList.contains(HIDDEN),
    );

    const stops =
      more && this.overflow.length ? [...enabled, more] : [...enabled];

    const index = stops.indexOf(event.target as HTMLButtonElement);
    const isRightToLeft = getComputedStyle(this.el).direction === 'rtl';
    const forward = isRightToLeft ? -1 : 1;

    const next = {
      ArrowRight: (index + forward + stops.length) % stops.length,
      ArrowLeft: (index - forward + stops.length) % stops.length,
      Home: 0,
      End: enabled.length - 1,
    }[key];

    if (next === undefined || index < 0 || !stops[next]) {
      return;
    }

    event.preventDefault();
    const tab = this.tabs[this.buttons().indexOf(stops[next] as never)];
    stops[next].focus();

    if (tab) {
      this.open(tab);
    }
  }

  private menuItems() {
    return this.overflow.map(tab => ({
      label: labelOf(tab),
      icon: tab.icon,
      badge: tab.badge,
      isDisabled: isDisabled(tab),
    }));
  }

  private openMenu(key: 'Home' | 'End' = 'Home') {
    this.activeIndex = indexAfterKey(this.menuItems(), -1, key);
    this.isOpen = true;
  }

  /** Hides the menu right away, so that the Tab key goes on from the button. */
  private closeMenu() {
    const menu = this.find('#menu');

    if (!this.isOpen || !menu) {
      return;
    }

    if (menu.contains(this.el.shadowRoot?.activeElement ?? null)) {
      this.find('.more')?.focus();
    }

    this.isOpen = false;
    this.activeIndex = -1;
    dropdownService.close(menu);
  }

  /** Shows the menu once its lines are there. */
  private syncMenu() {
    const menu = this.find('#menu');
    const more = this.find('.more');

    if (!this.isOpen || !menu || !more || menu.matches(':popover-open')) {
      return;
    }

    dropdownService.open(more, menu, () => this.closeMenu());
    scrollToActive(menu, this.activeIndex);
    this.find('#list')?.focus({ preventScroll: true });
  }

  private choose(index: number) {
    const tab = this.overflow[index];

    if (!tab || isDisabled(tab)) {
      return;
    }

    this.closeMenu();
    this.open(tab);
    // Gives the tab its place in the bar now, because a hidden button can't get the focus.
    this.layout();
    this.activeButton()?.focus();
  }

  private activate(index: number) {
    const menu = this.find('#menu');

    if (index >= 0 && menu) {
      this.activeIndex = index;
      scrollToActive(menu, index);
    }
  }

  private onMenuKeyDown(event: KeyboardEvent) {
    const { key } = event;
    const items = this.menuItems();

    if (event.isComposing || event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }

    if (key === 'Tab') {
      this.closeMenu();

      return;
    }

    if (key === 'Escape') {
      this.closeMenu();
    } else if (key === 'Enter' || (key === ' ' && !dropdownService.isTyping)) {
      this.choose(this.activeIndex);
    } else if (isMovingKey(key)) {
      this.activate(indexAfterKey(items, this.activeIndex, key));
    } else if ([...key].length === 1) {
      this.activate(
        indexOfText(items, this.activeIndex, dropdownService.type(key)),
      );
    } else {
      return;
    }

    // Otherwise the page scrolls, or the dialog around it closes.
    event.preventDefault();
  }
}
