<template>
  <IonPage>
    <IonHeader>
      <IonToolbar>
        <IonButtons slot="start">
          <IonBackButton default-href="/" />
        </IonButtons>
        <IonTitle>{{ isEditing ? 'Edit Note' : 'Add Note' }}</IonTitle>
      </IonToolbar>
    </IonHeader>

    <IonContent>
      <form class="note-form" @submit.prevent="saveNote">
        <IonItem>
          <IonInput
            v-model="title"
            label="Title"
            label-placement="stacked"
            placeholder="Your note title"
            :maxlength="120"
            required
          />
        </IonItem>
        <IonItem>
          <IonTextarea
            v-model="message"
            label="Note"
            label-placement="stacked"
            placeholder="Write the note to show"
            :auto-grow="true"
            :rows="8"
            required
          />
        </IonItem>
        <div class="form-actions">
          <IonButton expand="block" type="submit" :disabled="saving">
            {{ saving ? 'Saving…' : isEditing ? 'Save changes' : 'Add note' }}
          </IonButton>
          <IonButton expand="block" fill="clear" type="button" @click="goHome">
            Cancel
          </IonButton>
        </div>
      </form>
    </IonContent>
  </IonPage>
</template>

<script setup lang="ts">
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonPage,
  IonTextarea,
  IonTitle,
  IonToolbar,
  onIonViewWillEnter,
  toastController,
} from '@ionic/vue';
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { createNote, getNote, updateNote } from '../notes';

const route = useRoute();
const router = useRouter();
const title = ref('');
const message = ref('');
const saving = ref(false);
const isEditing = computed(() => route.name === 'edit-note');

onIonViewWillEnter(async () => {
  title.value = '';
  message.value = '';
  if (!isEditing.value) {
    return;
  }

  try {
    const id = route.params.id;
    if (typeof id !== 'string') {
      throw new Error('The note identifier is invalid.');
    }
    const note = await getNote(id);
    title.value = note.title;
    message.value = note.message;
  } catch (error) {
    await showMessage(errorMessage(error), 'danger');
    await goHome();
  }
});

async function showMessage(messageText: string, color: 'success' | 'danger') {
  const toast = await toastController.create({
    message: messageText,
    duration: 2500,
    color,
  });
  await toast.present();
}

function errorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'An unexpected error occurred.';
}

async function goHome() {
  await router.replace({ name: 'home' });
}

async function saveNote() {
  const cleanTitle = title.value.trim();
  const cleanMessage = message.value.trim();
  if (!cleanTitle || !cleanMessage) {
    await showMessage('Enter both a title and note text.', 'danger');
    return;
  }

  saving.value = true;
  try {
    if (isEditing.value) {
      const id = route.params.id;
      if (typeof id !== 'string') {
        throw new Error('The note identifier is invalid.');
      }
      await updateNote({ id, title: cleanTitle, message: cleanMessage });
    } else {
      await createNote(cleanTitle, cleanMessage);
    }
    await goHome();
  } catch (error) {
    await showMessage(errorMessage(error), 'danger');
  } finally {
    saving.value = false;
  }
}
</script>

<style scoped>
.note-form {
  padding: 8px 16px;
}

.form-actions {
  padding-top: 24px;
}
</style>
