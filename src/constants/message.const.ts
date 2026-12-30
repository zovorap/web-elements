import type { IconName } from '@models/icon.model';
import type { MessageType } from '@models/message.model';

/** The icon of each type, in `zwe-toast` and `zwe-message`. */
export const MESSAGE_ICONS: Record<MessageType, IconName> = {
  info: 'info',
  success: 'circle-check',
  warning: 'triangle-alert',
  error: 'circle-x',
};
