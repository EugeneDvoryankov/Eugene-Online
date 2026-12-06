import { onMounted, onUnmounted, ref } from 'vue';
import defaultLogo from './eugene-online-logo.svg';
import logoMarkup from './eugene-online-logo.svg?raw';

export function useBrandLogo() {
  const logo = ref(defaultLogo);
  let observer: MutationObserver | undefined;

  onMounted(() => {
    const root = document.documentElement;
    const favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"][type="image/svg+xml"]');

    function syncColors() {
      const palette = window.getComputedStyle(root);
      const background = palette.getPropertyValue('--on-primary').trim();
      const foreground = palette.getPropertyValue('--on-primary-text').trim();
      if (!background || !foreground) return;

      const colors = `<style>.brand-background{fill:${background}}.brand-initials{color:${foreground}}</style>`;
      const artwork = logoMarkup.replace('</svg>', `${colors}</svg>`);
      logo.value = `data:image/svg+xml,${encodeURIComponent(artwork)}`;
      if (favicon) favicon.href = logo.value;
    }

    observer = new MutationObserver(syncColors);
    observer.observe(root, { attributes: true, attributeFilter: ['data-brand', 'data-bs-theme'] });
    syncColors();
  });

  onUnmounted(() => observer?.disconnect());

  return logo;
}
