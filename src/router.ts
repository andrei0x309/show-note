import { createRouter, createWebHistory } from '@ionic/vue-router';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('./pages/HomePage.vue'),
    },
    {
      path: '/settings',
      name: 'settings',
      component: () => import('./pages/SettingsPage.vue'),
    },
    {
      path: '/note/new',
      name: 'new-note',
      component: () => import('./pages/NoteFormPage.vue'),
    },
    {
      path: '/note/:id/edit',
      name: 'edit-note',
      component: () => import('./pages/NoteFormPage.vue'),
    },
    {
      path: '/note/:id',
      name: 'show-note',
      component: () => import('./pages/ShowNotePage.vue'),
    },
  ],
});

export default router;
