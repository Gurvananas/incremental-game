/** Keyboard shortcuts of the game. They can be turned off in the settings. */

export type Shortcut =
  | { readonly kind: 'tab'; readonly index: number }
  | { readonly kind: 'murmur' }
  | { readonly kind: 'settings' };

/** What a keydown event tells: the character, and the physical key. */
export interface KeyPress {
  readonly key: string;
  readonly code: string;
  readonly ctrlKey: boolean;
  readonly metaKey: boolean;
  readonly altKey: boolean;
  readonly repeat: boolean;
}

/** Letters are read as typed, so they stay right on any keyboard layout. */
export const SHORTCUT_LETTERS = { murmur: 'm', settings: 's' } as const;

/** Tabs go by the digit keys, read by position: an AZERTY keyboard types & for 1 unshifted. */
const DIGIT_CODE = /^(?:Digit|Numpad)([1-9])$/;

/** The shortcut a key press asks for, if any. A held key does not repeat it. */
export function readShortcut(press: KeyPress): Shortcut | null {
  if (press.ctrlKey || press.metaKey || press.altKey || press.repeat) {
    return null;
  }
  const digit = DIGIT_CODE.exec(press.code)?.[1];
  if (digit !== undefined) {
    return { kind: 'tab', index: Number(digit) - 1 };
  }
  switch (press.key.toLowerCase()) {
    case SHORTCUT_LETTERS.murmur:
      return { kind: 'murmur' };
    case SHORTCUT_LETTERS.settings:
      return { kind: 'settings' };
    default:
      return null;
  }
}
