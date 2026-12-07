<script setup lang="ts">
import { t } from '@/i18n';
import { BContainer } from 'bootstrap-vue-next';

const internships = [
  { title: 'career.jobFullstack', description: 'career.jobFullstackDescription' },
  { title: 'career.jobDesign', description: 'career.jobDesignDescription' },
  { title: 'career.jobBackend', description: 'career.jobBackendDescription' },
  { title: 'career.jobMarketing', description: 'career.jobMarketingDescription' },
] as const;
</script>

<template>
  <BContainer tag="main" fluid="md" class="career-page py-5 overflow-x-hidden">
    <div class="career-hero text-center mb-5 px-3 py-5 rounded-4 shadow-sm">
      <h1 class="display-4 fw-bold">{{ t('career.title') }}</h1>
      <p class="career-secondary fs-5 mt-3 mb-0">{{ t('career.intro') }}</p>
    </div>

    <section class="job-list-container mx-auto" aria-labelledby="career-openings">
      <h2 id="career-openings" class="job-list-title mb-4 fw-bold pb-3">
        {{ t('career.openings') }} ({{ internships.length }})
      </h2>

      <article
        v-for="internship in internships"
        :key="internship.title"
        class="job-row p-4 mb-3 rounded-4 shadow-sm"
      >
        <h3 class="h4 fw-bold mb-2">{{ t(internship.title) }}</h3>
        <div class="career-secondary small d-flex gap-3 align-items-center mb-3">
          <span class="fw-medium">{{ t('career.gothenburg') }}</span>
          <span aria-hidden="true">|</span>
          <span class="fw-medium">{{ t('career.internship') }}</span>
        </div>
        <p class="job-description career-secondary mb-0">{{ t(internship.description) }}</p>
      </article>
    </section>
  </BContainer>
</template>

<style scoped>
.career-page {
  color: var(--on-text);
}

.career-hero {
  background-color: var(--on-surface);
  border: 1px solid var(--on-border);
}

.career-secondary {
  color: var(--on-text-secondary);
}

.job-list-container {
  max-width: 900px;
}

.job-list-title {
  border-bottom: 1px solid var(--on-border);
}

.job-row {
  background-color: var(--on-card-bg);
  border: 1px solid var(--on-border);
  border-inline-start-width: 4px;
  transition: transform 0.2s ease, border-color 0.2s ease;
}

.job-row:hover {
  border-inline-start-color: var(--on-primary);
  transform: translateX(8px);
}

.job-description {
  font-size: 0.95rem;
  line-height: 1.6;
}
</style>
