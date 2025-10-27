<template>
  <div class="categories-page">
    <div class="background-image"></div>
    <div class="category-container">
      <div 
        v-for="category in categories" 
        :key="category.id" 
        class="category-item" 
        @click="categoryClicked(category)">
        <img :src="category.image" alt="Category Image" class="category-image" />
        <p :style="{ color: category.textColor }" class="category-title">
          {{ category.name }}
        </p>
      </div>
    </div>
  </div>
</template>

<script>
import AdSense from '/src/components/AdSense.vue';
import { mapGetters } from 'vuex';
import sosImage from '@/images/soslogo.jpeg';
import goneImage from '@/images/gone.jpg';
import activitiesImage from '@/images/humanity.png';
import cleanImage from '@/images/ecology.jpg';
import charitiesImage from '@/images/charities.png';
import talkImage from '@/images/talk.jpg';

export default {
  name: 'App',
  components: {
    AdSense,
  },
  data() {
    return {
      ApiUrl: import.meta.env.VITE_APP_API_URL,
      lastRefreshTime: null,
      categories: [
        { id: 1, name: "SOS", image: sosImage, textColor: "darkorange" },
        { id: 2, name: "Gone", image: goneImage, textColor: "darkorange" },
        { id: 3, name: "Activities", image: activitiesImage, textColor: "darkorange" },
        { id: 4, name: "Clean", image: cleanImage, textColor: "darkorange" },
        { id: 6, name: "Charities", image: charitiesImage, textColor: "darkorange" },
        { id: 7, name: "Talk", image: talkImage, textColor: "darkorange" },
      ],
    };
  },
  mounted() {
     this.getValidAccessToken();
  },
  computed: {
    ...mapGetters(['getUser']),
  },
  methods: {
    async categoryClicked(category) {
      try {
        this.$router.push({ path: `/${category.name.toLowerCase()}` });
      } catch (error) {
        console.error("Failed to navigate:", error.message);
      }
    },
    async getValidAccessToken() {
      try {
        const accessToken = this.$store.getters.getToken;
        const refreshToken = this.$store.getters.getRefreshToken;

        if (!accessToken || this.isTokenExpired(accessToken)) {
          if (this.lastRefreshTime && Date.now() - this.lastRefreshTime < 30000) {
            console.warn("Refresh déjà tenté récemment, on saute");
            return;
          }

          if (refreshToken) {
            const newToken = await this.refreshAccessToken(refreshToken);

            if (newToken) {
              this.lastRefreshTime = Date.now();
              this.$store.commit('setToken', newToken);
            } else {
              console.warn("Impossible de rafraîchir le token");
              this.$store.commit('clearAuth');
            }
          }
        }
      } catch (err) {
        console.error("Erreur dans getValidAccessToken:", err);
      }
    },

    isTokenExpired(token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const expiry = payload.exp * 1000;
        return expiry < Date.now() + 60000; 
      } catch (e) {
        return true;
      }
    },

    async refreshAccessToken(refreshToken) {
      try {
        const formData = new FormData();
        formData.append('refreshToken', refreshToken);

        const response = await fetch(`${this.ApiUrl}/api/v1/UserAuth/RefreshToken`, {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          console.warn("RefreshToken invalide ou expiré");
          return null;
        }

        const { token, refreshToken: newRefreshToken } = await response.json();

        if (!token) return null;

        return { token, refreshToken: newRefreshToken };
      } catch (error) {
        console.error("Erreur pendant le refresh:", error);
        return null;
      }
    },
  },
};
</script>

<style scoped>
.categories-page {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: linear-gradient(to right, #ffcd39, #ff327d, #c03dcb);
  min-height: 100vh;
  padding: 20px;
}

.category-container {
  display: grid;
  grid-template-columns: repeat(3, 1fr); 
  gap: 20px;
  width: 100%;
  max-width: 1200px;
  padding: 20px 0;
}

.category-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  border-radius: 15px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.1);
  padding: 20px;
}

.category-item:hover {
  transform: scale(1.05);
  box-shadow: 0px 4px 20px rgba(0, 0, 0, 0.3);
}

.category-image {
  width: 150px;
  height: 150px;
  border-radius: 50%;
  object-fit: cover;
}

.category-title {
  font-weight: bold;
  font-size: 16px;
  margin-top: 10px;
  color: #ffffff !important; 
  text-align: center;
}

@media (max-width: 768px) {
  .category-container {
    grid-template-columns: repeat(2, 1fr);
    gap: 15px;
  }

  .category-item {
    padding: 15px;
  }

  .category-image {
    width: 120px;
    height: 120px;
  }

  .category-title {
    font-size: 14px;
  }
}

@media (max-width: 480px) {
  .category-container {
    grid-template-columns: repeat(2, 1fr); 
    gap: 10px;
  }

  .category-item {
    padding: 10px;
  }

  .category-image {
    width: 100px;
    height: 100px;
  }

  .category-title {
    font-size: 12px;
  }
}
</style>
