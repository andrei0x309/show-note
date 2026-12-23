import { Drivers, Storage } from '@ionic/storage';

export interface Note {
  id: string;
  title: string;
  message: string;
  createdAt: string;
}

export interface NoteBackup {
  version: 1;
  exportedAt: string;
  notes: Note[];
}

const storageName = '__noteShowDb';
const noteKeyPrefix = 'note-';
let storagePromise: Promise<Storage> | undefined;

interface NoteRecord {
  id: string;
  title: string;
  message: string;
  createdAt?: unknown;
}

function openStorage(): Promise<Storage> {
  if (!storagePromise) {
    const storage = new Storage({
      name: storageName,
      driverOrder: [Drivers.IndexedDB, Drivers.LocalStorage],
    });
    storagePromise = storage.create();
  }
  return storagePromise;
}

function isNoteRecord(value: unknown): value is NoteRecord {
  if (!value || typeof value !== 'object') {
    return false;
  }
  if (!('id' in value) || !('title' in value) || !('message' in value)) {
    return false;
  }
  return (
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.message === 'string'
  );
}

function isValidDate(value: unknown): value is string {
  return typeof value === 'string' && Number.isFinite(Date.parse(value));
}

function normalizeNote(value: unknown, fallbackDate: string): Note {
  if (!isNoteRecord(value)) {
    throw new Error('Saved note data is invalid.');
  }
  return {
    id: value.id,
    title: value.title,
    message: value.message,
    createdAt: isValidDate(value.createdAt) ? value.createdAt : fallbackDate,
  };
}

function createId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `note-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

function importedNotes(value: unknown): Note[] {
  let candidates: unknown[];

  if (Array.isArray(value)) {
    candidates = value;
  } else if (value && typeof value === 'object') {
    const backup = value as Record<string, unknown>;
    if ('version' in backup && backup.version !== 1) {
      throw new Error('This backup version is not supported.');
    }
    if (Array.isArray(backup.notes)) {
      candidates = backup.notes;
    } else {
      candidates = Object.entries(backup)
        .filter(([key]) => key.startsWith(noteKeyPrefix))
        .map(([, note]) => note);
    }
  } else {
    throw new Error('The selected file is not a valid notes backup.');
  }

  if (candidates.length === 0) {
    throw new Error('The selected file does not contain any notes.');
  }

  const importedAt = Date.now();
  return candidates.map((candidate, index) => {
    if (
      !isNoteRecord(candidate) ||
      !candidate.id.trim() ||
      !candidate.title.trim() ||
      !candidate.message.trim()
    ) {
      throw new Error(
        'The backup contains a note with missing or invalid fields.',
      );
    }
    return {
      id: candidate.id,
      title: candidate.title,
      message: candidate.message,
      createdAt: isValidDate(candidate.createdAt)
        ? candidate.createdAt
        : new Date(importedAt - index).toISOString(),
    };
  });
}

export async function listNotes(): Promise<Note[]> {
  const storage = await openStorage();
  const keys = (await storage.keys()).filter((key) =>
    key.startsWith(noteKeyPrefix),
  );
  const entries: { key: string; note: unknown }[] = await Promise.all(
    keys.map(async (key) => ({ key, note: await storage.get(key) })),
  );
  const migrationTime = Date.now();
  const orderedNotes: Note[] = [];
  for (const [index, entry] of entries.reverse().entries()) {
    const note = entry.note;
    if (note == null) {
      continue;
    }
    if (!isNoteRecord(note)) {
      throw new Error(`Saved note data for "${entry.key}" is invalid.`);
    }
    const normalizedNote = normalizeNote(
      note,
      new Date(migrationTime - index).toISOString(),
    );
    if (normalizedNote.createdAt !== note.createdAt) {
      await storage.set(`${noteKeyPrefix}${normalizedNote.id}`, normalizedNote);
    }
    orderedNotes.push(normalizedNote);
  }
  return orderedNotes;
}

export async function getNote(id: string): Promise<Note> {
  const storage = await openStorage();
  const note: unknown = await storage.get(`${noteKeyPrefix}${id}`);
  if (!isNoteRecord(note)) {
    throw new Error('This note could not be found.');
  }
  const normalizedNote = normalizeNote(note, new Date().toISOString());
  if (normalizedNote.createdAt !== note.createdAt) {
    await storage.set(`${noteKeyPrefix}${id}`, normalizedNote);
  }
  return normalizedNote;
}

export async function createNote(
  title: string,
  message: string,
): Promise<Note> {
  const storage = await openStorage();
  let id = createId();
  while (await storage.get(`${noteKeyPrefix}${id}`)) {
    id = createId();
  }
  const note: Note = {
    id,
    title,
    message,
    createdAt: new Date().toISOString(),
  };
  await storage.set(`${noteKeyPrefix}${note.id}`, note);
  return note;
}

export async function updateNote(note: Omit<Note, 'createdAt'>): Promise<void> {
  const storage = await openStorage();
  const key = `${noteKeyPrefix}${note.id}`;
  const current: unknown = await storage.get(key);
  if (!isNoteRecord(current)) {
    throw new Error('This note could not be found.');
  }
  await storage.set(key, {
    ...note,
    createdAt: isValidDate(current.createdAt)
      ? current.createdAt
      : new Date().toISOString(),
  });
}

export async function deleteNote(id: string): Promise<void> {
  const storage = await openStorage();
  const key = `${noteKeyPrefix}${id}`;
  if (!(await storage.get(key))) {
    throw new Error('This note could not be found.');
  }
  await storage.remove(key);
}

export async function exportNotes(): Promise<NoteBackup> {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    notes: await listNotes(),
  };
}

export async function importNotes(value: unknown): Promise<number> {
  const storage = await openStorage();
  const incoming = importedNotes(value);
  const existing = new Set((await listNotes()).map((note) => note.id));
  const imported = new Set<string>();

  for (const note of incoming) {
    let id = note.id;
    while (existing.has(id) || imported.has(id)) {
      id = createId();
    }
    imported.add(id);
    await storage.set(`${noteKeyPrefix}${id}`, { ...note, id });
  }

  return incoming.length;
}
