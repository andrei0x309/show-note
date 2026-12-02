import { Drivers, Storage } from '@ionic/storage';

export interface Note {
  id: string;
  title: string;
  message: string;
}

export interface NoteBackup {
  version: 1;
  exportedAt: string;
  notes: Note[];
}

const storageName = '__noteShowDb';
const noteKeyPrefix = 'note-';
let storagePromise: Promise<Storage> | undefined;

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

function isNote(value: unknown): value is Note {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const note = value as Record<string, unknown>;
  return (
    typeof note.id === 'string' &&
    typeof note.title === 'string' &&
    typeof note.message === 'string'
  );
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

  return candidates.map((candidate) => {
    if (
      !isNote(candidate) ||
      !candidate.id.trim() ||
      !candidate.title.trim() ||
      !candidate.message.trim()
    ) {
      throw new Error('The backup contains a note with missing or invalid fields.');
    }
    return {
      id: candidate.id,
      title: candidate.title,
      message: candidate.message,
    };
  });
}

export async function listNotes(): Promise<Note[]> {
  const storage = await openStorage();
  const keys = (await storage.keys()).filter((key) => key.startsWith(noteKeyPrefix));
  const notes: unknown[] = await Promise.all(keys.map((key) => storage.get(key)));
  return notes.flatMap((note, index) => {
    if (note == null) {
      return [];
    }
    if (!isNote(note)) {
      throw new Error(`Saved note data for "${keys[index]}" is invalid.`);
    }
    return [note];
  }).reverse();
}

export async function getNote(id: string): Promise<Note> {
  const storage = await openStorage();
  const note: unknown = await storage.get(`${noteKeyPrefix}${id}`);
  if (!isNote(note)) {
    throw new Error('This note could not be found.');
  }
  return note;
}

export async function createNote(title: string, message: string): Promise<Note> {
  const storage = await openStorage();
  let id = createId();
  while (await storage.get(`${noteKeyPrefix}${id}`)) {
    id = createId();
  }
  const note: Note = { id, title, message };
  await storage.set(`${noteKeyPrefix}${note.id}`, note);
  return note;
}

export async function updateNote(note: Note): Promise<void> {
  const storage = await openStorage();
  const key = `${noteKeyPrefix}${note.id}`;
  if (!(await storage.get(key))) {
    throw new Error('This note could not be found.');
  }
  await storage.set(key, note);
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
