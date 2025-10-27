<template>
  <div class="main-container">
    <div>
      <div class="row">
        <div class="col">
          <div v-if="loading" class="loading">
            <Vue3Lottie :animationData="animationData" :width="150" :height="150" />
          </div>

          <ul v-else-if="this.charities.length === 0" class="no-charities-animation">
            <Vue3Lottie :animationData="noDataAnimation" :width="250" :height="250" />
            <p class="empty-message">It's empty here</p>
          </ul>

          <ul v-if="!loading" class="charitie-list">
            <li v-for="charitie in this.charities" :key="charitie.id" @click="goTocharitieDetails(charitie.id)">
              <div class="charitie-item">
                <div v-if="charitie.images.blob" class="charitie-image-container">
                  <img :src="`data:image/jpeg;base64,${charitie.images.blob}`" alt="charitie Image" class="charitie-image" />
                </div>
                <div class="charitie-details">
                  <div class="charitie-name">{{ charitie.name }}</div>
                </div>
              </div>
            </li>
          </ul>
        </div>
      </div>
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
      charities: [],
      loading: true,
    };
  },
  computed: {
    ...mapGetters(['getUser']),
  },
  mounted() {
    this.fetchcharities();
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
    async fetchcharities() {
    try {
      const token = this.$store.getters.getToken; 
      const userId = this.getUser.userId;
      const response = await axios.get(`${this.ApiUrl}/api/v1/Charities/GetLikedCharitiesByUserId/${userId}`, {
      headers: {
        Authorization: `Bearer ${token}`, 
      },
    });
    
      const data = await response?.data;
      this.charities = data;
  } catch (error) {
    console.error('Error fetching charities:', error);
  } finally {
    this.loading = false;
  }
    },
    goTocharitieDetails(id) {
      this.$router.push({ name: 'donationdetails', params: { id } });
    },
    formatDate(date) {
      return date; 
    },
  },
});
</script>


<style scoped>
.main-container {
  background-color: #DD3CD6;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  min-height: 100vh;
  padding-top: 20px;
}

.row {
  width: 100%;
  display: flex;
  justify-content: center;
}

.col {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  max-width: 1200px;
  padding: 0 15px;
}

.charitie-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 15px;
  align-items: center;
  width: 100%;
}

.charitie-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 15px;
  width: 100%;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  box-shadow: 0px 4px 10px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease;
  background-color: white;
}

.charitie-item:hover {
  transform: scale(1.05);
}

.empty-message {
  text-align: center;
  color: white;
  margin-top: 15px;
  font-size: 22px;
}

.loading {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
}

.charitie-image {
  width: 100%;
  max-width: 300px;
  height: auto;
  object-fit: cover;
  border-radius: 8px;
  margin-bottom: 10px;
}

.charitie-details {
  color: black;
  text-align: center;
}

.charitie-name {
  font-size: 18px;
  font-weight: bold;
  margin-top: 10px;
}

.no-charities-animation {
  text-align: center;
}

@media (max-width: 768px) {
  .charitie-list {
    gap: 10px;
  }

  .charitie-item {
    padding: 10px;
  }

  .charitie-name {
    font-size: 16px;
  }

  .charitie-image {
    max-width: 100%;
  }
}
</style>