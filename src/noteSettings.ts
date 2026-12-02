import { ref } from 'vue';

const fontSizeKey = 'shownote-note-font-size';
const showTitleKey = 'shownote-show-note-title';
const defaultFontSize = 30;
const minimumFontSize = 16;
const maximumFontSize = 64;

function readFontSize(): number {
  const saved = localStorage.getItem(fontSizeKey);
  if (saved === null) {
    return defaultFontSize;
  }

  const value = Number(saved);
  return Number.isInteger(value) && value >= minimumFontSize && value <= maximumFontSize
    ? value
    : defaultFontSize;
}

function readShowTitle(): boolean {
  return localStorage.getItem(showTitleKey) !== 'false';
}

export const noteFontSize = ref(readFontSize());
export const showNoteTitle = ref(readShowTitle());

export function updateNoteFontSize(value: number) {
  if (
    !Number.isInteger(value) ||
    value < minimumFontSize ||
    value > maximumFontSize
  ) {
    throw new Error('Choose a note size between 16 and 64 pixels.');
  }

  localStorage.setItem(fontSizeKey, String(value));
  noteFontSize.value = value;
}

export function updateShowNoteTitle(value: boolean) {
  localStorage.setItem(showTitleKey, String(value));
  showNoteTitle.value = value;
}
