<template>
  <main class="container py-5">
    <div class="card-deck">
      <div class="card text-center" style="width: 100%">
        <div class="card-body d-flex flex-column justify-content-center">
          <h1 class="card-title font-weight-bold mb-4">{{ t('nav.about') }}</h1>

          <p class="card-text" style="white-space: pre-line">
            {{ t('about') }}
          </p>

          <RouterLink :to="publicLink('/contact', '?scrollTop=true')" class="btn btn-primary align-self-center">
            {{ t('contact.projectCta') }}
          </RouterLink>
        </div>
      </div>
    </div>
  </main>
</template>

<script lang="ts">
import { t } from '@/i18n';
import { publicLink } from '@/seo';
export default {
  setup() {
    return { t, publicLink };
  },
  name: 'AboutUs',
};
</script>

<style scoped>
.card-deck .card {
  margin-bottom: 2rem;
}

.card-body p {
  margin-bottom: 1rem;
  text-align: justify;
}
</style>
