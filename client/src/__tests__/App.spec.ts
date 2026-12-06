import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

import { flushPromises, mount } from '@vue/test-utils';
import { createMemoryHistory } from 'vue-router';
import App from '../App.vue';
import { createSiteRouter } from '../router';

describe('App', () => {
  it('switches the language of a public page and keeps its query and fragment', async () => {
    const router = createSiteRouter(createMemoryHistory());
    await router.push('/about-us?source=test#team');
    const wrapper = mount(App, { global: { plugins: [router] } });

    try {
      expect(wrapper.get('h1').text()).toBe('About us');
      await wrapper.get('.language-toggle').trigger('click');
      await flushPromises();

      expect(router.currentRoute.value.fullPath).toBe('/sv/about-us?source=test#team');
      expect(wrapper.get('h1').text()).toBe('Om oss');
      expect(wrapper.get('header').get('a[href="/sv/products"]').text()).toBe('Våra tjänster');

      await wrapper.get('.language-toggle').trigger('click');
      await flushPromises();

      expect(router.currentRoute.value.fullPath).toBe('/about-us?source=test#team');
      expect(wrapper.get('h1').text()).toBe('About us');
    } finally {
      wrapper.unmount();
    }
  });

  it('updates the logo and favicon when the accent or colour mode changes', async () => {
    const root = document.documentElement;
    const previousBrand = root.getAttribute('data-brand');
    const previousMode = root.getAttribute('data-bs-theme');
    root.removeAttribute('data-brand');

    const stylesheet = document.createElement('style');
    stylesheet.textContent = readFileSync('src/styles/themes.css', 'utf8');
    const favicon = document.createElement('link');
    favicon.rel = 'icon';
    favicon.type = 'image/svg+xml';
    document.head.append(stylesheet, favicon);

    const router = createSiteRouter(createMemoryHistory());
    await router.push('/');
    const wrapper = mount(App, { global: { plugins: [router] } });

    function expectMatchingIcons() {
      const source = wrapper.get('img.company-logo').attributes('src') ?? '';
      const palette = window.getComputedStyle(root);
      expect(source).toBe(favicon.getAttribute('href'));
      expect(source).toMatch(/^data:image\/svg\+xml,/);
      const artwork = decodeURIComponent(source.slice(source.indexOf(',') + 1));
      expect(artwork).toContain(`.brand-background{fill:${palette.getPropertyValue('--on-primary').trim()}}`);
      expect(artwork).toContain(`.brand-initials{color:${palette.getPropertyValue('--on-primary-text').trim()}}`);
      return source;
    }

    try {
      await flushPromises();
      const originalIcon = expectMatchingIcons();

      for (const colour of ['purple', 'blue', 'green', 'orange']) {
        await wrapper.get(`.color-${colour}`).trigger('click');
        await flushPromises();
        expect(expectMatchingIcons()).not.toBe(originalIcon);
      }

      const beforeToggle = expectMatchingIcons();
      await wrapper.get('.theme-toggle').trigger('click');
      await flushPromises();
      expect(expectMatchingIcons()).not.toBe(beforeToggle);

      await wrapper.get('.reset-color-button').trigger('click');
      await flushPromises();
      expect(expectMatchingIcons()).toBe(originalIcon);
    } finally {
      wrapper.unmount();
      favicon.remove();
      stylesheet.remove();
      if (previousBrand === null) root.removeAttribute('data-brand');
      else root.setAttribute('data-brand', previousBrand);
      if (previousMode === null) root.removeAttribute('data-bs-theme');
      else root.setAttribute('data-bs-theme', previousMode);
    }
  });
});
