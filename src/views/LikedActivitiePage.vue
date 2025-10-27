<template>
  <div class="main-container"> 
    <div>
      <div class="row">
        <div class="col-lg-3">
          <div v-if="loading" class="loading">
            <Vue3Lottie :animationData="animationData" :width="200" :height="200" />
          </div>

          <ul v-else-if="activities.length === 0" class="no-activities">
            <Vue3Lottie :animationData="noDataAnimation" :width="300" :height="300" />
            <p class="empty-message">It's empty here</p>
          </ul>

          <ul v-if="!loading" class="activity-list">
            <li v-for="activity in activities" :key="activity.id" @click="goToActivityDetails(activity.id)" class="activity-item">
              <div class="activity-content">

                <div v-if="activity.images.blob" class="activity-image-container">
                  <img :src="`data:image/jpeg;base64,${activity.images.blob}`" alt="Activity Image" class="activity-image" />
                </div>
                
                <div class="activity-details">
                  <div class="activity-name">{{ activity.name }}</div>
                  <div class="activity-date">{{ formatDate(activity.start_date) }}</div>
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
import noDataAnimation from "@/assets/animations/Empty.json";
import axios from 'axios';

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
      activities: [],
      loading: true,
    };
  },
  computed: {
    ...mapGetters(['getUser']),
  },
  mounted() {
    this.fetchActivities();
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
    async fetchActivities() {
    try {
      const token = this.$store.getters.getToken; 
      const userId = this.getUser.userId;
      const response = await axios.get(`${this.ApiUrl}/api/v1/Activities/GetLikedActivitiesByUserId/${userId}`, {
      headers: {
        Authorization: `Bearer ${token}`, 
      },
    });
    
      const data = await response?.data;
      this.activities = data;
  } catch (error) {
    console.error('Error fetching activities:', error);
  } finally {
    this.loading = false;
  }
    },
    goToActivityDetails(id) {
      this.$router.push({ name: 'activitiesdetails', params: { id } });
    },
    formatDate(date) {
      return date; 
    },
  },
});
</script>

<style scoped>
.main-container {
  background-color: #fdb213;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  min-height: 100vh;
  padding-top: 50px;
  padding-bottom: 20px;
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
  width: 100%; 
  max-width: 1200px;
}

.activity-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 20px;
  align-items: center;
}

.activity-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 15px;
  width: 100%;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  transition: transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out;
}

.activity-item:hover {
  transform: scale(1.05);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
}

.activity-content {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.activity-image-container {
  width: 300px;
  height: 200px;
  margin-bottom: 15px;
}

.activity-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 8px;
}

.activity-details {
  text-align: center;
}

.activity-name {
  font-size: 18px;
  font-weight: bold;
  color: #333;
}

.activity-date {
  font-size: 14px;
  color: #666;
  margin-top: 5px;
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
  margin-top: 20px;
}

.no-activities {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  width: 100%;
}

.no-activities Vue3Lottie {
  margin-bottom: 20px;
}

@media (max-width: 768px) {
  .col-lg-3 {
    width: 100%;
  }

  .activity-item {
    width: 90%;
  }

  .activity-image {
    width: 100%;
    height: 150px;
  }
}
</style>