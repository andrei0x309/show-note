<template>
  <IonPage>
    <IonHeader>
      <IonToolbar>
        <IonButtons slot="start">
          <IonBackButton default-href="/" />
        </IonButtons>
        <IonTitle>Show Note</IonTitle>
      </IonToolbar>
    </IonHeader>

    <IonContent :fullscreen="true">
      <div v-if="loading" class="note-state">
        <IonSpinner name="crescent" />
      </div>
      <div
        v-else-if="note"
        class="display-note"
        :class="{ 'display-note--normal': noteDisplayAlignment === 'normal' }"
      >
        <h1 v-if="showNoteTitle" :style="{ fontSize: `${noteFontSize * 1.2}px` }">
          {{ note.title }}
        </h1>
        <p :style="{ fontSize: `${noteFontSize}px` }">{{ note.message }}</p>
        <time v-if="showNoteDate" class="note-date" :datetime="note.createdAt">
          {{ formatNoteDate(note.createdAt) }}
        </time>
      </div>
    </IonContent>
  </IonPage>
</template>

<script setup lang="ts">
import { Capacitor } from '@capacitor/core';
import { KeepAwake } from '@capacitor-community/keep-awake';
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonPage,
  IonSpinner,
  IonTitle,
  IonToolbar,
  onIonViewWillEnter,
  onIonViewWillLeave,
  toastController,
} from '@ionic/vue';
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { formatNoteDate } from '../noteDate';
import {
  noteDisplayAlignment,
  noteFontSize,
  showNoteDate,
  showNoteTitle,
} from '../noteSettings';
import { getNote, type Note } from '../notes';

const route = useRoute();
const router = useRouter();
const note = ref<Note>();
const loading = ref(true);
let awakeRequest: Promise<void> | undefined;

onIonViewWillEnter(() => {
  void loadNote();
  awakeRequest = keepScreenAwake();
});
onIonViewWillLeave(stopKeepingScreenAwake);

async function loadNote() {
  loading.value = true;
  try {
    const id = route.params.id;
    if (typeof id !== 'string') {
      throw new Error('The note identifier is invalid.');
    }
    note.value = await getNote(id);
  } catch (error) {
    await showMessage(errorMessage(error), 'danger');
    await router.replace({ name: 'home' });
  } finally {
    loading.value = false;
  }
}

async function keepScreenAwake() {
  if (!Capacitor.isNativePlatform()) {
    return;
  }

  try {
    await KeepAwake.keepAwake();
  } catch (error) {
    await showMessage(
      `Could not keep the screen awake: ${errorMessage(error)}`,
      'danger',
    );
  }
}

async function stopKeepingScreenAwake() {
  const request = awakeRequest;
  awakeRequest = undefined;
  if (!Capacitor.isNativePlatform()) {
    return;
  }

  if (!request) {
    return;
  }

  await request;
  try {
    await KeepAwake.allowSleep();
  } catch (error) {
    await showMessage(
      `Could not restore normal screen sleep: ${errorMessage(error)}`,
      'danger',
    );
  }
}

async function showMessage(messageText: string, color: 'success' | 'danger') {
  const toast = await toastController.create({
    message: messageText,
    duration: 3000,
    color,
  });
  await toast.present();
}

function errorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'An unexpected error occurred.';
}
</script>

<style scoped>
.display-note {
  min-height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 20px;
  padding: 32px 24px;
  text-align: center;
}

.display-note h1 {
  width: 100%;
  font-weight: 700;
  margin: 0;
  overflow-wrap: anywhere;
}

.display-note p {
  width: 100%;
  font-weight: 400;
  line-height: 1.35;
  margin: 0;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.display-note .note-date {
  color: var(--ion-color-medium);
  font-size: 0.875rem;
}

.display-note--normal {
  justify-content: flex-start;
  align-items: stretch;
  text-align: start;
}

.display-note--normal h1,
.display-note--normal p {
  text-align: start;
}

.note-state {
  min-height: 70vh;
  display: grid;
  place-items: center;
}
</style>
