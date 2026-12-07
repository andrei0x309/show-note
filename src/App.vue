<template>
  <IonApp>
    <IonRouterOutlet />
  </IonApp>
</template>

<script setup lang="ts">
import { IonApp, IonRouterOutlet, useBackButton } from "@ionic/vue";
import { App } from "@capacitor/app";
import { useRoute, useRouter } from "vue-router";

const router = useRouter();
const route = useRoute();

useBackButton(10, () => {
  const isHomePage = route.path === "/" || route.path === "/home";

  if (!isHomePage) {
    router.back();
  } else {
    App.minimizeApp();
  }
});
</script>