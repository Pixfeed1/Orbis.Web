<template>
  <div class="main-container">
    <div class="content-container">
      <div class="row">
        <div class="col-lg-3">
          <div v-if="loading" class="loading">
            <Vue3Lottie :animationData="animationData" :width="200" :height="200" />
          </div>

          <ul v-else-if="activities.length === 0" class="no-activities-animation">
            <Vue3Lottie :animationData="noDataAnimation" :width="300" :height="300" />
            <p class="empty-message">It's empty here</p>
          </ul>

          <ul v-if="!loading" class="activity-list">
            <li v-for="activity in activities" :key="activity.id">
              <div class="activity-item">
                <div v-if="activity.images.blob" class="activity-image-container">
                  <img :src="`data:image/jpeg;base64,${activity.images.blob}`" alt="Activity Image" class="activity-image" />
                </div>
                <div class="activity-details">
                  <div class="activity-name">{{ activity.name }}</div>
                  <div class="activity-date">{{ formatDate(activity.start_date) }}</div>
                  <div class="activity-actions">
                    <img :src="`src/images/update.png`" class="update-image" @click="updateActivity(activity.id)" />
                    <img :src="`src/images/delete.png`" class="delete-image" @click="deleteActivity(activity.id)" />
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
    async fetchActivities() {
      try {
        const token = this.$store.getters.getToken;
        const userId = this.getUser.userId;
        const response = await axios.get(`${this.ApiUrl}/api/v1/Activities/all`, {
      headers: {
        Authorization: `Bearer ${token}`, 
      },
    });
        const data = response.data;
        this.activities = data.filter(activity => activity.userId === userId);
      } catch (error) {
        console.error('Error fetching activities:', error);
      } finally {
        this.loading = false;
      }
    },
    goToActivityDetails(id) {
      this.$router.push({ name: 'activitiesdetails', params: { id } });
    },
    updateActivity(id) {
      this.$router.push({ name: 'updateactivitie', params: { id } });
    },
    async deleteActivity(activityId) {
      try {
        const token = this.$store.getters.getToken;
        const response = await axios.delete(`${this.ApiUrl}/api/v1/Activities/${activityId}`, {
        headers: {
          Authorization: `Bearer ${token}`, 
        },
      });

        if (response.status === 200) {
          await this.fetchActivities();
          alert("Activity deleted successfully");
        } else {
          alert("Failed to delete activity");
        }
      } catch (error) {
        console.error('Error deleting activity:', error);
        alert("An error occurred while deleting activity");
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
  background-color: #fdb213;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  min-height: 100vh;
  padding-top: 50px;
}

.content-container {
  width: 100%;
  max-width: 1200px;
  padding: 15px;
}

.row {
  display: flex;
  justify-content: center;
}

.col-lg-3 {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  padding: 10px;
}

.activity-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
}

.activity-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
  width: 100%;
  background-color: #fff;
  margin-bottom: 15px;
  border-radius: 8px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s ease-in-out;
}

.activity-item:hover {
  transform: translateY(-5px);
}

.activity-image-container {
  width: 100%;
  max-width: 320px;
  overflow: hidden;
  border-radius: 8px;
}

.activity-image {
  width: 100%;
  height: 200px;
  object-fit: cover;
}

.activity-details {
  text-align: center;
  margin-top: 15px;
  color: #333;
}

.activity-name {
  font-size: 20px;
  font-weight: bold;
  margin-bottom: 5px;
}

.activity-date {
  font-size: 16px;
  color: #777;
  margin-bottom: 10px;
}

.activity-actions {
  display: flex;
  justify-content: center;
  gap: 15px;
}

.activity-actions img {
  width: 25px;
  height: 25px;
  cursor: pointer;
  transition: transform 0.2s ease-in-out;
}

.activity-actions img:hover {
  transform: scale(1.1);
}

.empty-message {
  text-align: center;
  color: white;
  margin-top: 20px;
  font-size: 24px;
}

.loading {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  width: 100%;
}
</style>