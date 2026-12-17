import { describe, expect, it } from 'vitest';
import { readShortcut, type KeyPress } from './shortcuts';

const press = (key: string, code: string, extra: Partial<KeyPress> = {}): KeyPress => ({
  key,
  code,
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  repeat: false,
  ...extra,
});

describe('readShortcut', () => {
  it('opens tabs with the digit keys, whatever the layout types', () => {
    expect(readShortcut(press('1', 'Digit1'))).toEqual({ kind: 'tab', index: 0 });
    expect(readShortcut(press('&', 'Digit1'))).toEqual({ kind: 'tab', index: 0 });
    expect(readShortcut(press('9', 'Numpad9'))).toEqual({ kind: 'tab', index: 8 });
    expect(readShortcut(press('0', 'Digit0'))).toBeNull();
  });

  it('reads letters as typed, in either case', () => {
    expect(readShortcut(press('m', 'KeyM'))).toEqual({ kind: 'murmur' });
    expect(readShortcut(press('M', 'Semicolon'))).toEqual({ kind: 'murmur' });
    expect(readShortcut(press('s', 'KeyS'))).toEqual({ kind: 'settings' });
    expect(readShortcut(press('x', 'KeyX'))).toBeNull();
  });

  it('leaves key combinations to the browser', () => {
    expect(readShortcut(press('s', 'KeyS', { ctrlKey: true }))).toBeNull();
    expect(readShortcut(press('1', 'Digit1', { metaKey: true }))).toBeNull();
    expect(readShortcut(press('m', 'KeyM', { altKey: true }))).toBeNull();
  });

  it('does not repeat while a key is held', () => {
    expect(readShortcut(press('m', 'KeyM', { repeat: true }))).toBeNull();
  });
});
