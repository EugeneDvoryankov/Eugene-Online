import { createApp, watchEffect } from 'vue';
import { brandName } from './branding';
import { language, t } from './i18n';
import App from './App.vue';
import { createSiteRouter } from './router';
import { noIndex, publicHead } from './seo';
import { createWebHistory } from 'vue-router';
import axios from 'axios';
import VueAxios from 'vue-axios';
// Add the necessary CSS for BoostrapVueNext
import 'bootstrap/dist/css/bootstrap.css';
import 'bootstrap-vue-next/dist/bootstrap-vue-next.css';
// For Bootstrap Icons
import 'bootstrap-icons/font/bootstrap-icons.css';
import './styles/themes.css';

const app = createApp(App);
const router = createSiteRouter(createWebHistory(import.meta.env.BASE_URL));

app.use(router);
// const axiosClient = axios.create({ baseURL: 'http://localhost:8080' });
app.use(VueAxios, axios);

void router.isReady().then(() => {
  watchEffect(() => {
    document.documentElement.lang = language.value;
    const { publicPath, language: routeLanguage, title, titleKey } = router.currentRoute.value.meta;
    const defaultTitle = typeof title === 'string' ? title : brandName;
    const head = publicPath && routeLanguage ? publicHead(publicPath, routeLanguage) : {
      title: titleKey ? `${t(titleKey)} | ${brandName}` : defaultTitle,
      tags: [noIndex],
    };

    document.title = head.title;
    document.head.querySelectorAll('[data-site-seo]').forEach((tag) => tag.remove());
    for (const { tag, attributes, text } of head.tags) {
      const element = document.createElement(tag);
      element.setAttribute('data-site-seo', '');
      for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
      if (text) element.textContent = text;
      document.head.append(element);
    }
  });

  app.mount('#app');
});
