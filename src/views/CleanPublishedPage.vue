<template>
  <div class="main-container"> 
    <div>
      <div class="row">
        <div class="col-lg-3">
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
                  <div class="clean-date">{{ formatDate(clean.start_date) }}</div>
                  
                  <div class="action-buttons">
                    <img :src="`src/images/update.png`" class="updatd-image" @click.stop="updateClean(clean.id)" />
                    <img :src="`src/images/delete.png`" class="delete-image" @click="deleteClean(clean.id)" />
                  </div>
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
    const response = await axios.get(`${this.ApiUrl}/api/v1/Clean/all`, {
      headers: {
        Authorization: `Bearer ${token}`, 
      },
    });

    const data = await response?.data;
    this.clean = data.filter(clean => clean.userId === userId);
  } catch (error) {
    console.error('Error fetching clean:', error);
  } finally {
    this.loading = false;
  }
    },
    goTocleanDetails(id) {
      this.$router.push({ name: 'cleandetails', params: { id } });
    },
    updateClean(id) {
      this.$router.push({ name: 'updateclean', params: { id } });
    },
    async deleteClean(cleanId) {
      try {
        const token = this.$store.getters.getToken; 
        const response = await axios.delete(`${this.ApiUrl}/api/v1/Clean/${cleanId}`, {
      headers: {
        Authorization: `Bearer ${token}`, 
      },
    });

        if (response.status === 200) {
          await this.fetchActivities();
          alert("Clean deleted successfully");
        } else {
          alert("Failed to delete clean");
        }
      } catch (error) {
        console.error('Error deleting clean:', error);
        alert("An error occurred while deleting clean");
      }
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
  padding-bottom: 50px;  
}

.row {
  width: 100%;
  display: flex;
  justify-content: center;
}

.col-lg-3 {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.clean-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  align-items: center; 
  gap: 20px; 
  background-color: white;
}

.clean-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 15px;
  width: 100%;
  background: rgba(255, 255, 255, 0.1); 
  border-radius: 10px; 
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1); 
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.clean-item:hover {
  transform: scale(1.05); 
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2); 
}

.empty-message {
  text-align: center;
  color: white;
  margin-top: 10px;
  font-size: 25px;
}

.loading {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  width: 100%; 
}

.clean-image {
  width: 100%; 
  max-width: 320px; 
  max-height: 220px;
  object-fit: cover; 
  border-radius: 8px;
}

.clean-details {
  color: black;
  text-align: center;
  margin-top: 10px;
}

.action-buttons {
  display: flex;
  justify-content: center;
  gap: 15px; 
  margin-top: 10px;
}

.updatd-image,
.delete-image {
  width: 30px;
  height: 30px;
  cursor: pointer;
  transition: opacity 0.3s ease;
}

.updatd-image:hover,
.delete-image:hover {
  opacity: 0.7; 
}

.no-clean-animation {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;
}

</style>