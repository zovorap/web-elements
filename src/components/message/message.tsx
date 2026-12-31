import { Component, Element, Host, Prop, State, Watch, h } from '@stencil/core';
import type { MessageType } from '@models/message.model';
import { MESSAGE_ICONS } from '@constants/message.const';
import { addHtmlStyles, createHtml } from '@utils/html';

const HTML_SLOT = 'html';

/**
 * A message that is part of the page, for example above a form. It looks like a `zwe-toast`, but it stays in its place
 * and doesn't close.
 *
 * @slot - Your own elements, such as buttons. Replaces `content`.
 * @part message - The box.
 * @part icon - The icon of its type.
 * @part heading - The heading.
 * @part text - The text below the heading.
 */
@Component({ tag: 'zwe-message', styleUrl: 'message.scss', shadow: true })
export class ZweMessage {
  @Element() el!: HTMLElement;

  /** Sets the icon and the color. */
  @Prop({ reflect: true }) type: MessageType = 'info';

  /** The main message, in bold. */
  @Prop() heading = '';

  /**
   * More details below the heading: a text, or simple HTML such as links, lists and headings. Classes of the page work
   * in it. Tags, attributes and styles that are not safe are left out.
   *
   * Escape anything that a user typed, at least each `&` and `<`. Without that, a part of the text can disappear, and it
   * could use your classes or link to a bad site.
   */
  @Prop() content = '';

  /** Whether there is something inside the tag. */
  @State() hasOwnContent = false;

  connectedCallback() {
    this.updateHtml();
  }

  componentWillLoad() {
    this.updateOwnContent();
  }

  @Watch('content')
  updateHtml() {
    // Looks for it in the page, because a copy of this element already has one.
    this.findHtml()?.remove();

    if (this.content) {
      addHtmlStyles(this.el);
      this.el.append(createHtml(this.content, HTML_SLOT));
    }
  }

  render() {
    const isEmpty = !this.content && !this.hasOwnContent;

    return (
      <Host>
        <div part="message" class={`message --${this.type}`}>
          <zwe-icon
            part="icon"
            class="icon"
            name={MESSAGE_ICONS[this.type]}
          ></zwe-icon>

          <div class="content">
            {this.heading && (
              <div part="heading" class="heading">
                {this.heading}
              </div>
            )}

            <div part="text" class={{ text: true, '--empty': isEmpty }}>
              <slot onSlotchange={() => this.updateOwnContent()}>
                {this.content && (
                  <div class="html">
                    <slot name={HTML_SLOT}></slot>
                  </div>
                )}
              </slot>
            </div>
          </div>
        </div>
      </Host>
    );
  }

  private updateOwnContent() {
    const html = this.findHtml();

    this.hasOwnContent =
      [...this.el.children].some(child => child !== html) ||
      [...this.el.childNodes].some(
        node => node instanceof Text && !!node.data.trim(),
      );
  }

  private findHtml() {
    return this.el.querySelector(`:scope > [slot="${HTML_SLOT}"]`);
  }
}
