import { brandName } from '@/branding';
import AboutUsView from '@/views/AboutUsView.vue';
import ContactView from '@/views/ContactView.vue';
import LandingPageView from '@/views/LandingPageView.vue';
import ProductsView from '@/views/ProductsView.vue';
import * as auth from '../services/auth';
import { createRouter, type RouterHistory, type RouteRecordRaw } from 'vue-router';
import { setLanguage, type MessageKey } from '@/i18n';
import { languages, publicPaths, publicUrl } from '@/seo';
import BlogsView from '@/views/BlogsView.vue';
import CareerView from '@/views/CareerView.vue';

declare module 'vue-router' {
  interface RouteMeta {
    titleKey?: MessageKey;
  }
}

const publicViews = {
  '/': LandingPageView,
  '/products': ProductsView,
  '/about-us': AboutUsView,
  '/contact': ContactView,
  '/career': CareerView,
  '/blogs': BlogsView,
};

const publicRoutes = languages.flatMap((language) => publicPaths.map((publicPath) => ({
  path: publicUrl(publicPath, language),
  component: publicViews[publicPath],
  meta: { language, publicPath },
})));

const routes: RouteRecordRaw[] = [
  ...publicRoutes,
  { path: '/orders/:orderId', name: 'order', component: () => import('@/views/OrderView.vue'), meta: { titleKey: 'pages.order' } },
  { path: '/profile', component: () => import('@/views/ProfileView.vue'), meta: { titleKey: 'pages.profile' } },
  { path: '/register', component: () => import('@/views/RegisterView.vue'), meta: { titleKey: 'pages.register' } },
  { path: '/login', component: () => import('@/views/LoginView.vue'), meta: { titleKey: 'pages.login' } },
  { path: '/orders/:orderId/payment', component: () => import('@/views/PaymentView.vue'), meta: { titleKey: 'pages.payment' } },
  {
    path: '/dashboard',
    component: () => import('@/views/DashboardView.vue'),
    meta: { admin: true },
    // Children is the page content
    // When no subroute is added show the users page
    children: [
      { path: '', component: () => import('@/views/DashboardUserView.vue'), meta: { title: `Användare | ${brandName} Dashboard` } },
      { path: 'users', component: () => import('@/views/DashboardUserView.vue'), meta: { title: `Användare | ${brandName} Dashboard` } },
      { path: 'products', component: () => import('@/views/DashboardProductView.vue'), meta: { title: `Produkter | ${brandName} Dashboard` } },
      { path: 'orders', component: () => import('@/views/DashboardOrderView.vue'), meta: { title: `Beställningar | ${brandName} Dashboard` } },
      { path: 'bookings', component: () => import('@/views/DashboardBookingView.vue'), meta: { title: `Bokningar | ${brandName} Dashboard` } },
      { path: 'blogs', component: () => import('@/views/DashboardBlogView.vue'), meta: { title: `Bloggar | ${brandName} Dashboard` } },
    ],
  },
];

export function createSiteRouter(history: RouterHistory) {
  const router = createRouter({
    history,
    routes,
    scrollBehavior(to, _from, savedPosition) {
      // Footer links ask to return to the top of the destination page.
      return savedPosition ?? (to.query.scrollTop === 'true' ? { top: 0 } : false);
    },
  });

  router.beforeEach((to) => {
    if (to.meta.admin === true) {
      if (!auth.isLoggedIn.value) return '/login';
      if (!auth.isAdmin.value) return '/profile';
    }
  });

  router.afterEach((to, _from, failure) => {
    if (!failure && to.meta.language) setLanguage(to.meta.language);
  });

  return router;
}
