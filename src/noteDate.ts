const noteDateFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
});

export function formatNoteDate(value: string): string {
  return noteDateFormatter.format(new Date(value));
}
