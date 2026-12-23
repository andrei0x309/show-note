import { computed, ref, watchEffect } from 'vue';

export type ThemePreference = 'system' | 'light' | 'dark';

const storageKey = 'shownote-theme';
const themePreference = ref<ThemePreference>('system');
const systemPrefersDark = ref(false);

export const isDarkMode = computed(
  () =>
    themePreference.value === 'dark' ||
    (themePreference.value === 'system' && systemPrefersDark.value),
);

export function initializeTheme() {
  const savedPreference = localStorage.getItem(storageKey);
  if (
    savedPreference === 'system' ||
    savedPreference === 'light' ||
    savedPreference === 'dark'
  ) {
    themePreference.value = savedPreference;
  }

  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
  systemPrefersDark.value = systemTheme.matches;
  systemTheme.addEventListener('change', (event) => {
    systemPrefersDark.value = event.matches;
  });

  watchEffect(() => {
    const darkMode = isDarkMode.value;
    document.documentElement.classList.toggle('ion-palette-dark', darkMode);
    document.documentElement.style.colorScheme = darkMode ? 'dark' : 'light';
  });
}

export function toggleThemePreference() {
  const nextPreference = isDarkMode.value ? 'light' : 'dark';
  localStorage.setItem(storageKey, nextPreference);
  themePreference.value = nextPreference;
}
