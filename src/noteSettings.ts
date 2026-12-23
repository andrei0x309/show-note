import { ref } from 'vue';

const fontSizeKey = 'shownote-note-font-size';
const showTitleKey = 'shownote-show-note-title';
const showDateKey = 'shownote-show-note-date';
const noteOrderKey = 'shownote-note-order';
const noteDisplayAlignmentKey = 'shownote-note-display-alignment';
const defaultFontSize = 30;
const minimumFontSize = 16;
const maximumFontSize = 64;

export type NoteOrder = 'newest-first' | 'oldest-first';
export type NoteDisplayAlignment = 'centered' | 'normal';

function readFontSize(): number {
  const saved = localStorage.getItem(fontSizeKey);
  if (saved === null) {
    return defaultFontSize;
  }

  const value = Number(saved);
  return Number.isInteger(value) &&
    value >= minimumFontSize &&
    value <= maximumFontSize
    ? value
    : defaultFontSize;
}

function readShowTitle(): boolean {
  return localStorage.getItem(showTitleKey) !== 'false';
}

function readShowDate(): boolean {
  return localStorage.getItem(showDateKey) === 'true';
}

function readNoteOrder(): NoteOrder {
  return localStorage.getItem(noteOrderKey) === 'oldest-first'
    ? 'oldest-first'
    : 'newest-first';
}

function readNoteDisplayAlignment(): NoteDisplayAlignment {
  return localStorage.getItem(noteDisplayAlignmentKey) === 'normal'
    ? 'normal'
    : 'centered';
}

export const noteFontSize = ref(readFontSize());
export const showNoteTitle = ref(readShowTitle());
export const showNoteDate = ref(readShowDate());
export const noteOrder = ref<NoteOrder>(readNoteOrder());
export const noteDisplayAlignment = ref<NoteDisplayAlignment>(
  readNoteDisplayAlignment(),
);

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

export function updateShowNoteDate(value: boolean) {
  localStorage.setItem(showDateKey, String(value));
  showNoteDate.value = value;
}

export function updateNoteOrder(value: NoteOrder) {
  localStorage.setItem(noteOrderKey, value);
  noteOrder.value = value;
}

export function updateNoteDisplayAlignment(value: NoteDisplayAlignment) {
  if (value !== 'centered' && value !== 'normal') {
    throw new Error('Choose a valid note display alignment.');
  }

  localStorage.setItem(noteDisplayAlignmentKey, value);
  noteDisplayAlignment.value = value;
}
