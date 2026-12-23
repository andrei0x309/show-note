<template>
  <IonPage>
    <IonHeader>
      <IonToolbar>
        <IonButtons slot="start">
          <IonBackButton default-href="/" />
        </IonButtons>
        <IonTitle>Settings</IonTitle>
      </IonToolbar>
    </IonHeader>

    <IonContent>
      <IonList>
        <IonListHeader>
          <IonLabel>Notes</IonLabel>
        </IonListHeader>
        <IonItem>
          <IonLabel>
            <h2>Note text size</h2>
            <p>{{ noteFontSize }} px</p>
          </IonLabel>
        </IonItem>
        <IonItem class="range-item">
          <IonRange
            :min="16"
            :max="64"
            :step="2"
            :value="noteFontSize"
            :aria-label="'Note text size'"
            :pin="true"
            @ionChange="changeFontSize"
          />
        </IonItem>
        <IonItem>
          <IonToggle
            :checked="showNoteTitle"
            @ionChange="changeTitleVisibility"
          >
            Show note title
          </IonToggle>
        </IonItem>
        <IonItem>
          <IonToggle
            :checked="showNoteDate"
            @ionChange="changeDateVisibility"
          >
            Show date on note view
          </IonToggle>
        </IonItem>
        <IonItem>
          <IonSelect
            label="Note order"
            label-placement="stacked"
            interface="popover"
            :value="noteOrder"
            @ionChange="changeNoteOrder"
          >
            <IonSelectOption value="newest-first">Newest to oldest</IonSelectOption>
            <IonSelectOption value="oldest-first">Oldest to newest</IonSelectOption>
          </IonSelect>
        </IonItem>
        <IonItem>
          <IonSelect
            label="Note display alignment"
            label-placement="stacked"
            interface="popover"
            :value="noteDisplayAlignment"
            @ionChange="changeNoteDisplayAlignment"
          >
            <IonSelectOption value="centered">Centered</IonSelectOption>
            <IonSelectOption value="normal">Normal</IonSelectOption>
          </IonSelect>
        </IonItem>

        <IonListHeader>
          <IonLabel>Backup</IonLabel>
        </IonListHeader>
        <IonItem button detail @click="fileInput?.click()">
          <IonIcon slot="start" :icon="cloudUploadOutline" />
          <IonLabel>Import notes</IonLabel>
        </IonItem>
        <IonItem button detail @click="exportBackup">
          <IonIcon slot="start" :icon="cloudDownloadOutline" />
          <IonLabel>Export notes</IonLabel>
        </IonItem>
      </IonList>

      <input
        ref="fileInput"
        class="file-input"
        type="file"
        accept=".json,application/json"
        @change="importBackup"
      />

      <IonCard>
        <IonCardHeader>
          <IonCardTitle>About Show Note</IonCardTitle>
        </IonCardHeader>
        <IonCardContent>
          Show Note lets you save and display notes. The screen stays awake while a note is
          displayed, so it remains visible when you need it.
          <p>
            <a href="https://flashsoft.eu/projects" target="_blank" rel="noopener noreferrer">
              Explore more projects from this author
            </a>
          </p>
        </IonCardContent>
      </IonCard>
    </IonContent>
  </IonPage>
</template>

<script setup lang="ts">
import { Capacitor } from '@capacitor/core';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import {
  IonBackButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonPage,
  IonRange,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToggle,
  IonToolbar,
  toastController,
} from '@ionic/vue';
import { cloudDownloadOutline, cloudUploadOutline } from 'ionicons/icons';
import { ref } from 'vue';
import {
  noteDisplayAlignment,
  noteFontSize,
  noteOrder,
  showNoteDate,
  showNoteTitle,
  updateNoteDisplayAlignment,
  updateNoteFontSize,
  updateNoteOrder,
  updateShowNoteDate,
  updateShowNoteTitle,
} from '../noteSettings';
import { exportNotes, importNotes } from '../notes';

const fileInput = ref<HTMLInputElement>();

async function showMessage(
  message: string,
  color: 'success' | 'warning' | 'danger' = 'success',
) {
  const toast = await toastController.create({
    message,
    duration: 2500,
    color,
    position: 'bottom',
  });
  await toast.present();
}

function errorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'An unexpected error occurred.';
}

function changeFontSize(
  event: CustomEvent<{ value: number | { lower: number; upper: number } }>,
) {
  if (typeof event.detail.value !== 'number') {
    return;
  }

  try {
    updateNoteFontSize(event.detail.value);
  } catch (error) {
    void showMessage(errorMessage(error), 'danger');
  }
}

function changeTitleVisibility(event: CustomEvent<{ checked: boolean }>) {
  try {
    updateShowNoteTitle(event.detail.checked);
  } catch (error) {
    void showMessage(errorMessage(error), 'danger');
  }
}

function changeDateVisibility(event: CustomEvent<{ checked: boolean }>) {
  try {
    updateShowNoteDate(event.detail.checked);
  } catch (error) {
    void showMessage(errorMessage(error), 'danger');
  }
}

function changeNoteOrder(event: CustomEvent<{ value?: string }>) {
  const value = event.detail.value;
  if (value !== 'newest-first' && value !== 'oldest-first') {
    return;
  }

  try {
    updateNoteOrder(value);
  } catch (error) {
    void showMessage(errorMessage(error), 'danger');
  }
}

function changeNoteDisplayAlignment(event: CustomEvent<{ value?: string }>) {
  const value = event.detail.value;
  if (value !== 'centered' && value !== 'normal') {
    return;
  }

  try {
    updateNoteDisplayAlignment(value);
  } catch (error) {
    void showMessage(errorMessage(error), 'danger');
  }
}

async function exportBackup() {
  try {
    const backup = await exportNotes();
    const data = JSON.stringify(backup, null, 2);
    const fileName = `shownote-backup-${new Date().toISOString().slice(0, 10)}.json`;

    if (Capacitor.isNativePlatform()) {
      const file = await Filesystem.writeFile({
        path: fileName,
        data,
        directory: Directory.Cache,
        encoding: Encoding.UTF8,
      });
      await Share.share({
        title: 'Show Note backup',
        text: 'Export your Show Note notes',
        url: file.uri,
        dialogTitle: 'Export notes',
      });
    } else {
      const url = URL.createObjectURL(
        new Blob([data], { type: 'application/json' }),
      );
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      link.click();
      URL.revokeObjectURL(url);
    }
    await showMessage('Notes exported.');
  } catch (error) {
    await showMessage(errorMessage(error), 'danger');
  }
}

async function importBackup(event: Event) {
  const input = event.target;
  if (!(input instanceof HTMLInputElement)) {
    return;
  }

  const file = input.files?.[0];
  if (!file) {
    return;
  }

  try {
    const value: unknown = JSON.parse(await file.text());
    const count = await importNotes(value);
    if (count === 0) {
      await showMessage('No new notes in this backup.', 'warning');
    } else {
      await showMessage(`${count} note${count === 1 ? '' : 's'} imported.`);
    }
  } catch (error) {
    await showMessage(errorMessage(error), 'danger');
  } finally {
    input.value = '';
  }
}
</script>

<style scoped>
.range-item {
  --inner-padding-end: 0;
  --padding-start: 16px;
}

.file-input {
  display: none;
}

ion-card {
  margin: 24px 16px;
}

ion-card-content p {
  margin-top: 16px;
}
</style>
