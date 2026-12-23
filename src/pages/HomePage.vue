<template>
  <IonPage>
    <IonHeader>
      <IonToolbar>
        <IonTitle>
          <span class="header-title">
            <img class="header-icon" :src="appIcon" alt="" />
            Show Note
          </span>
        </IonTitle>
        <IonButtons slot="end">
          <IonButton
            :aria-label="isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'"
            :aria-pressed="isDarkMode"
            @click="toggleTheme"
          >
            <IonIcon slot="icon-only" :icon="isDarkMode ? sunnyOutline : moonOutline" />
          </IonButton>
          <IonButton
            v-if="notes.length > 0"
            :aria-label="searchVisible ? 'Close search' : 'Search notes'"
            :aria-pressed="searchVisible"
            @click="toggleSearch"
          >
            <IonIcon
              slot="icon-only"
              :icon="searchVisible ? closeOutline : searchOutline"
            />
          </IonButton>
          <IonButton aria-label="Settings" @click="openSettings">
            <IonIcon slot="icon-only" :icon="settingsOutline" />
          </IonButton>
        </IonButtons>
      </IonToolbar>
    </IonHeader>

    <IonContent :fullscreen="true">
      <div
        v-if="searchVisible && notes.length > 0 && !loading && !loadError"
        class="search-panel"
      >
        <IonSearchbar
          :value="searchQuery"
          placeholder="Search notes"
          :debounce="0"
          @ionInput="updateSearchQuery"
        />
        <IonSegment
          :value="searchScope"
          aria-label="Search fields"
          @ionChange="updateSearchScope"
        >
          <IonSegmentButton value="title">
            <IonLabel>Title</IonLabel>
          </IonSegmentButton>
          <IonSegmentButton value="body">
            <IonLabel>Body</IonLabel>
          </IonSegmentButton>
          <IonSegmentButton value="both">
            <IonLabel>Both</IonLabel>
          </IonSegmentButton>
        </IonSegment>
      </div>

      <div v-if="loading" class="state-message">
        <IonSpinner name="crescent" />
      </div>
      <div v-else-if="loadError" class="state-message">
        <p>{{ loadError }}</p>
        <IonButton fill="outline" @click="loadNotes">Try again</IonButton>
      </div>
      <div v-else-if="notes.length === 0" class="state-message">
        <IonIcon class="empty-icon" :icon="documentTextOutline" />
        <h2>You have no notes yet</h2>
        <p>Create a note to show it on your screen.</p>
        <IonButton @click="addNote">
          <IonIcon slot="start" :icon="addOutline" />
          Add a note
        </IonButton>
      </div>

      <div v-else-if="filteredNotes.length === 0" class="state-message">
        <IonIcon class="empty-icon" :icon="searchOutline" />
        <h2>No matching notes</h2>
        <p>Try another search or choose a different field.</p>
        <IonButton fill="outline" @click="clearSearch">Clear search</IonButton>
      </div>

      <IonList v-else class="note-list">
        <IonItem v-for="note in filteredNotes" :key="note.id" class="note-item">
          <IonLabel class="ion-text-wrap">
            <h2>{{ note.title }}</h2>
            <p class="note-date">
              <time :datetime="note.createdAt">{{ formatNoteDate(note.createdAt) }}</time>
            </p>
            <p class="note-preview">{{ note.message }}</p>
          </IonLabel>
          <IonButtons slot="end">
            <IonButton :aria-label="`Show ${note.title}`" @click="showNote(note.id)">
              <IonIcon slot="icon-only" :icon="eyeOutline" />
            </IonButton>
            <IonButton :aria-label="`Edit ${note.title}`" @click="editNote(note.id)">
              <IonIcon slot="icon-only" :icon="createOutline" />
            </IonButton>
            <IonButton
              color="danger"
              :aria-label="`Delete ${note.title}`"
              @click="confirmDelete(note)"
            >
              <IonIcon slot="icon-only" :icon="trashOutline" />
            </IonButton>
          </IonButtons>
        </IonItem>
      </IonList>

      <IonFab v-if="notes.length > 0" slot="fixed" vertical="bottom" horizontal="end">
        <IonFabButton aria-label="Add a note" @click="addNote">
          <IonIcon :icon="addOutline" />
        </IonFabButton>
      </IonFab>
    </IonContent>
  </IonPage>
</template>

<script setup lang="ts">
import {
  alertController,
  IonButton,
  IonButtons,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonPage,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonSpinner,
  IonTitle,
  IonToolbar,
  onIonViewWillEnter,
  toastController,
} from '@ionic/vue';
import {
  addOutline,
  closeOutline,
  createOutline,
  documentTextOutline,
  eyeOutline,
  moonOutline,
  searchOutline,
  settingsOutline,
  sunnyOutline,
  trashOutline,
} from 'ionicons/icons';
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import appIcon from '../../resources/icon-small.png';
import { formatNoteDate } from '../noteDate';
import { noteOrder } from '../noteSettings';
import { listNotes, type Note, deleteNote as removeNote } from '../notes';
import { isDarkMode, toggleThemePreference } from '../theme';

type SearchScope = 'title' | 'body' | 'both';

const router = useRouter();
const notes = ref<Note[]>([]);
const loading = ref(true);
const loadError = ref('');
const searchVisible = ref(false);
const searchQuery = ref('');
const searchScope = ref<SearchScope>('both');
const orderedNotes = computed(() =>
  [...notes.value].sort((first, second) => {
    const difference =
      Date.parse(first.createdAt) - Date.parse(second.createdAt);
    if (difference !== 0) {
      return noteOrder.value === 'newest-first' ? -difference : difference;
    }
    return first.id.localeCompare(second.id);
  }),
);
const filteredNotes = computed(() => {
  const query = searchQuery.value.trim().toLowerCase();
  if (!query) {
    return orderedNotes.value;
  }

  return orderedNotes.value.filter((note) => {
    const matchesTitle = note.title.toLowerCase().includes(query);
    const matchesBody = note.message.toLowerCase().includes(query);
    if (searchScope.value === 'title') {
      return matchesTitle;
    }
    if (searchScope.value === 'body') {
      return matchesBody;
    }
    return matchesTitle || matchesBody;
  });
});

onIonViewWillEnter(loadNotes);

async function showMessage(
  message: string,
  color: 'success' | 'danger' = 'success',
) {
  const toast = await toastController.create({
    message,
    duration: 2500,
    color,
    position: 'bottom',
  });
  await toast.present();
}

function messageFromError(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'An unexpected error occurred.';
}

async function loadNotes() {
  loading.value = true;
  loadError.value = '';
  try {
    notes.value = await listNotes();
  } catch (error) {
    loadError.value = messageFromError(error);
  } finally {
    loading.value = false;
  }
}

function addNote() {
  void router.push({ name: 'new-note' });
}

function showNote(id: string) {
  void router.push({ name: 'show-note', params: { id } });
}

function editNote(id: string) {
  void router.push({ name: 'edit-note', params: { id } });
}

function openSettings() {
  void router.push({ name: 'settings' });
}

function toggleSearch() {
  searchVisible.value = !searchVisible.value;
  if (!searchVisible.value) {
    clearSearch();
  }
}

function clearSearch() {
  searchQuery.value = '';
  searchScope.value = 'both';
}

function updateSearchQuery(event: CustomEvent<{ value?: string | null }>) {
  searchQuery.value = event.detail.value ?? '';
}

function updateSearchScope(event: CustomEvent<{ value?: string | number }>) {
  const value = event.detail.value;
  if (value === 'title' || value === 'body' || value === 'both') {
    searchScope.value = value;
  }
}

function toggleTheme() {
  try {
    toggleThemePreference();
  } catch (error) {
    void showMessage(messageFromError(error), 'danger');
  }
}

async function confirmDelete(note: Note) {
  const alert = await alertController.create({
    header: 'Delete note?',
    message: `Delete "${note.title}"? This cannot be undone.`,
    buttons: [
      { text: 'Cancel', role: 'cancel' },
      {
        text: 'Delete',
        role: 'destructive',
        handler: () => {
          void removeNoteAndRefresh(note);
        },
      },
    ],
  });
  await alert.present();
}

async function removeNoteAndRefresh(note: Note) {
  try {
    await removeNote(note.id);
    notes.value = notes.value.filter((savedNote) => savedNote.id !== note.id);
    if (notes.value.length === 0) {
      searchVisible.value = false;
      clearSearch();
    }
    await showMessage('Note deleted.');
  } catch (error) {
    await showMessage(messageFromError(error), 'danger');
  }
}
</script>

<style scoped>
.header-title {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.header-icon {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  object-fit: cover;
}

.search-panel {
  padding: 8px 16px 12px;
}

.search-panel ion-searchbar {
  padding-inline: 0;
}

.note-list {
  padding-bottom: 88px;
}

.note-item {
  --padding-start: 16px;
}

.note-item h2 {
  font-weight: 650;
  margin-bottom: 2px;
}

.note-date {
  color: var(--ion-color-medium);
  font-size: 0.75rem;
  margin: 0 0 6px;
}

.note-preview {
  display: -webkit-box;
  overflow: hidden;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
}

.state-message {
  min-height: 65vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 24px;
  text-align: center;
}

.state-message p {
  color: var(--ion-color-medium);
}

.empty-icon {
  font-size: 56px;
  color: var(--ion-color-primary);
}
</style>
