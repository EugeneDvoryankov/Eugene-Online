import { describe, it, expect } from 'vitest';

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
});
