<template>
  <div class="main-container">
    <div class="content-wrapper">
      <div v-if="loading" class="loading">
        <Vue3Lottie :animationData="animationData" :width="200" :height="200" />
      </div>
      <ul v-else-if="this.clean.length === 0" class="no-clean-animation">
        <Vue3Lottie :animationData="noDataAnimation" :width="300" :height="300" />
        <p class="empty-message">It's empty here</p>
      </ul>
      <ul v-if="!loading" class="clean-list">
        <li v-for="clean in this.clean" :key="clean.id" @click="goTocleanDetails(clean.id)">
          <div class="clean-item">
            <div v-if="clean.images.blob" class="clean-image-container">
              <img :src="`data:image/jpeg;base64,${clean.images.blob}`" alt="clean Image" class="clean-image" />
            </div>
            <div class="clean-details">
              <div class="clean-name">{{ clean.name }}</div>
            </div>
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex';
import { defineComponent } from 'vue';
import { Vue3Lottie } from 'vue3-lottie'
import animationData from "@/assets/animations/loading.json";
import axios from 'axios';
import noDataAnimation from "@/assets/animations/Empty.json";

export default defineComponent({
  components: {
    Vue3Lottie,
  },
  data() {
    return {
      ApiUrl: import.meta.env.VITE_APP_API_URL,
      noDataAnimation,
      animationData,
      imageUrl: '', 
      clean: [],
      loading: true,
    };
  },
  computed: {
    ...mapGetters(['getUser']),
  },
  mounted() {
    this.fetchclean();
  },
  methods: {
  async getImageUrl(id) {
  try {    
    const token = this.$store.getters.getToken;          
    const response = axios.get(`${this.ApiUrl}/api/v1/Images/GetImageBlobById/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
    this.imageUrl = `data:image/jpeg;base64,${response.data}`;
  } catch (error) {
    console.error('Error fetching image:', error);
  }
  },
    async fetchclean() {
    try {
      const token = this.$store.getters.getToken;
      const userId = this.getUser.userId;
      const response = await axios.get(`${this.ApiUrl}/api/v1/Clean/GetLikedCleanByUserId/${userId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response?.data;
      this.clean = data;
  } catch (error) {
    console.error('Error fetching clean:', error);
  } finally {
    this.loading = false;
  }
    },
    goTocleanDetails(id) {
      this.$router.push({ name: 'cleandetails', params: { id } });
    },
    formatDate(date) {
      return date; 
    },
  },
});
</script>

<style scoped>
.main-container {
  background-color: #34CF1D;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  min-height: 100vh;
  padding-top: 50px;
}

.content-wrapper {
  width: 100%;
  max-width: 1200px; 
  padding: 0 20px; 
  display: flex;
  flex-direction: column;
  align-items: center;
}

.clean-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 20px; 
}

.clean-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 15px;
  background-color: #fff;
  border-radius: 10px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  width: 250px;
  cursor: pointer;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.clean-item:hover {
  transform: translateY(-10px); 
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.15); 
}

.clean-image-container {
  width: 100%;
  height: 200px;
  overflow: hidden;
  border-radius: 10px;
}

.clean-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.clean-details {
  text-align: center;
  color: #333;
  margin-top: 10px;
}

.clean-name {
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.empty-message {
  text-align: center;
  color: white;
  margin-top: 20px;
  font-size: 22px;
  font-weight: 600;
}

.loading {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  width: 100%;
}

.no-clean-animation {
  text-align: center;
}

@media (max-width: 768px) {
  .clean-list {
    flex-direction: column;
    align-items: center;
  }

  .clean-item {
    width: 100%;
    margin-bottom: 20px;
  }

  .clean-name {
    font-size: 16px;
  }

  .empty-message {
    font-size: 18px;
  }
}
</style>