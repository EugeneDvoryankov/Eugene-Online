<template>
  <header>
    <input type="checkbox" id="hamburger-toggle" />

    <div class="header">

      <RouterLink :to="publicLink('/')" class="logo-link" :aria-label="brandName">
        
        <img 
            :src="logo"
            alt=""
            class="company-logo"
          />  

        <span class="company-name text-white">{{ brandName }}</span>

      </RouterLink>

      <div class="header-right">
        <div class="header-actions">
          <BButton
            variant="link"
            class="theme-toggle"
            @click="toggleTheme"
            :aria-label="mode === 'dark' ? t('nav.lightTheme') : t('nav.darkTheme')"
            :title="mode === 'dark' ? t('nav.lightTheme') : t('nav.darkTheme')"
          >
            <i
              class="bi"
              :class="mode === 'dark' ? 'bi-moon-fill' : 'bi-sun-fill'"
            ></i>
          </BButton>
          <button
            type="button"
            class="language-toggle"
            :lang="language === 'en' ? 'sv' : 'en'"
            :aria-label="language === 'en' ? 'Svenska' : 'English'"
            @click="switchLanguage"
          >
            <span class="language-label">{{ language === 'en' ? 'Svenska' : 'English' }}</span>
            <span class="language-code" aria-hidden="true">{{ language === 'en' ? 'SV' : 'EN' }}</span>
          </button>
          <RouterLink
            :to="publicLink('/')" class="header-link">
            {{ t('nav.home') }}
          </RouterLink>
          <RouterLink
            :to="publicLink('/about-us')" class="header-link"
          >
            {{ t('nav.about') }}
          </RouterLink>
          <RouterLink
            :to="publicLink('/products')" class="header-link"
          >
            {{ t('nav.services') }}
          </RouterLink>
        
        </div>
      </div>
    </div>

    

    
  </header>
</template>

<script lang="ts">
import { brandName } from '@/branding';
import { language, t, toggleLanguage } from '@/i18n';
import { publicLink, publicUrl } from '@/seo';
import { RouterLink, useRouter } from 'vue-router';
import * as auth from '../services/auth';
import type { User } from '@/types';
import * as api from '../api';
import BookingModal from './BookingModal.vue';
import { useBrandLogo } from './useBrandLogo';
import { BButton, BDropdown, BDropdownItem, useColorMode } from 'bootstrap-vue-next';

/* const username = computed(() => {
  if (!email.value) return "";
  return email.value.split("@")[0];
  return 'testUsername';
}); */

export default {
  components: {
    RouterLink,
    BookingModal,
    BButton,
    BDropdown,
    BDropdownItem,
  },
  data() {
    return {
      user: null as User | null,
    };
  },
  computed: {
    isLoggedIn(): boolean {
      return auth.isLoggedIn.value;
    },
    token(): string | null {
      return auth.basicToken.value;
    },
  },
  methods: {
    async fetchUser() {
      try {
        const myUser = await api.getMyUser();
        this.user = myUser;
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (error) {
        this.user = null;
      }
    },
    logout() {
      console.log('Logging out');
      auth.clearCredentials();
      // Redirect to the landing page in case the user is on an authenticated route
      this.router.push(publicLink('/'));
    },
  },
  setup() {
    const router = useRouter();
    const logo = useBrandLogo();

    const colorModeOptions = { persist: true, initialValue: 'dark' } as const;
    const mode = useColorMode(colorModeOptions);

    function toggleTheme() {
      mode.value = mode.value === 'dark' ? 'light' : 'dark'; 
    }

    function switchLanguage() {
      const next = language.value === 'en' ? 'sv' : 'en';
      const { meta, query, hash } = router.currentRoute.value;
      if (meta.publicPath) {
        void router.push({ path: publicUrl(meta.publicPath, next), query, hash });
      } else {
        toggleLanguage();
      }
    }

    return { brandName, logo, t, language, publicLink, switchLanguage, router, mode, toggleTheme };
    
  },
  async mounted() {
    // Fetch user when the component mounts and also when the login state changes
    await this.fetchUser();
  },
  watch: {
    /* async token(updatedToken: string | null, oldToken: string | null) {
      if (updatedToken && !oldToken) {
        console.log('Token changed, fetching user again');
        // User just logged in, retry fetching
        await this.fetchUser();
      }
    }, */
    // If the user logs in or out try to fetch the user again
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    async isLoggedIn(updatedValue: boolean, oldValue: boolean) {
      await this.fetchUser();
    },
  },
};
</script>

<style scoped>

.header {
  overflow: hidden;
  background-color: var(--on-header-bg);
  padding: 20px 10px;
}

.header-link{
  color: var(--on-header-link);
}

.theme-toggle {
  color: var(--on-header-link);
  font-size: 1.4rem;
  padding: 0.4rem 0.7rem;
  border: none;
  text-decoration: none;
}

.theme-toggle:hover {
  color: var(--on-header-link);
  background-color: rgba(255, 255, 255, 0.15);
}

.language-toggle {
  margin-inline: 0.35rem;
  padding: 0.35rem 0.55rem;
  border: 1px solid currentColor;
  border-radius: 4px;
  background: transparent;
  color: var(--on-header-link);
}

.language-toggle:hover {
  background-color: rgba(255, 255, 255, 0.15);
}

.language-code {
  display: none;
}

.header a {
  float: left;
  text-align: center;
  padding: 12px;
  text-decoration: none;
  font-size: 18px; 
  line-height: 25px;
  border-radius: 4px;
}

.header a.logo {
  font-size: 25px;
  font-weight: bold;
}

.header a:hover {
  background-color: #ddd;
  color: black;
}

.header a.active {
  background-color: dodgerblue;
  color: white;
}

.header-right {
  float: right;
}

.header-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
}

.top-header {
  background-color: #574bfc;
  color: white;
  font-size: 1rem;
  padding: 0.5rem 1.5rem;
}

.bottom-header {
  background-color: #fff;
  font-size: 0.9rem;
  padding-top: 0.25rem;
  padding-bottom: 0.25rem;
  padding-left: 1.5rem;
  padding-right: 1.5rem;
}

.hamburger {
  font-size: 20px;
  cursor: pointer;
}

.bottom-header .logo {
  font-size: 1.4rem;
}


.logo-link  {
  display: flex;
  float: left;
  align-items: center;
  padding: 0;
  text-decoration: none;
  gap: 5px;
}

.company-logo {
  display: block;
  width: auto;
  height: 40px;
  max-width: 220px;
  object-fit: contain;
}

@media (max-width: 767.98px) {
  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 4px;
    padding: 4px 8px;
  }

  .header .logo-link {
    flex-shrink: 0;
    padding: 0;
  }

  .company-logo {
    height: clamp(24px, 8vw, 32px);
  }

  .company-name,
  .language-label {
    display: none;
  }

  .language-code {
    display: inline;
  }

  .header-actions {
    flex-wrap: nowrap;
    column-gap: clamp(2px, 1vw, 6px);
  }

  .header-link,
  .language-toggle {
    white-space: nowrap;
  }

  .header a.header-link {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    padding: 0 2px;
    font-size: clamp(0.7rem, 3.4vw, 0.875rem);
    line-height: 1.15;
  }

  .theme-toggle {
    min-height: 44px;
    padding: 0 3px;
    font-size: 1.1rem;
  }

  .language-toggle {
    min-height: 32px;
    margin-inline: 2px;
    padding: 0 4px;
    font-size: 0.75rem;
  }
}

/* https://stackoverflow.com/questions/44808474 */
.no-router-underline {
  color: inherit;
  text-decoration: none;
}

.center-absolute {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}

.user-dropdown {
  border: 0;
}

#hamburger-container {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  z-index: 5;
  padding: 0;
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  translate: -100% 0%;
  transition: translate 0.3s ease-in-out;
}

#hamburger-menu {
  min-width: 25vw;
  background-color: #ffffff;
}

#hamburger-toggle {
  display: none;
}

#hamburger-toggle:checked ~ #hamburger-container {
  translate: 0% 0%;
}

.hamburger-menu-item {
  border: 0;
}

.hamburger-menu-item.active {
  color: #fff;
  background-color: #574bfc;
  border-top-left-radius: 0;
  border-top-right-radius: 0;
}
</style>
