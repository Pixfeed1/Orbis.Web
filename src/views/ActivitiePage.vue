<template>
  <div class="content-container">
    <div class="search-filter-section">
      <select v-model="selectedCategoryId" @change="filterByCategory" class="category-picker">
        <option value="">Categories</option>
        <option v-for="category in categories" :key="category.id" :value="category.id">{{ category.name }}</option>
      </select>

      <select v-model="selectedTimeInterval" @change="filteredActivities" class="time-interval-picker">
        <option value="">When</option>
        <option value="Today">Today</option>
        <option value="Tomorrow">Tomorrow</option>
        <option value="This Week">This Week</option>
        <option value="This Weekend">This Weekend</option>
        <option value="This Month">This Month</option>
      </select>

      <search-bar @search="filterByLocation" class="search-bar" />

      <button class="add-activity-btn" @click="addClicked">
        <img :src="newActivitie" alt="Add" />
      </button>
    </div>

    <div v-if="loading" class="loading">
      <Vue3Lottie :animationData="animationData" :width="200" :height="200" />
    </div>

    <div v-if="!loading" class="section popular-section">
      <h2>Popular</h2>
      <div class="item-list">
        <div v-for="item in filteredActivities" :key="item.id" class="item-card" @click="goToActivitieDetails(item.id)">
          <div v-if="item.images.blob" class="activity-image-container">
            <img :src="`data:image/jpeg;base64,${item.images.blob}`" alt="Activity Image" class="activity-image" />
          </div>
          <p class="activity-name">{{ item.name }}</p>
          <p class="activity-date">{{ formatDate(item.start_date) }}</p>
        </div>
      </div>
    </div>

    <div v-if="!loading" class="section recent-section">
      <h2>Recent</h2>
      <div class="item-list">
        <div v-for="item in filteredActivities" :key="item.id" class="item-card" @click="goToActivitieDetails(item.id)">
          <div v-if="item.images.blob" class="activity-image-container">
            <img :src="`data:image/jpeg;base64,${item.images.blob}`" alt="Activity Image" class="activity-image" />
          </div>
          <p class="activity-name">{{ item.name }}</p>
          <p class="activity-date">{{ formatDate(item.start_date) }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex';
import { defineComponent } from 'vue';
import animationData from "@/assets/animations/loading.json";
import SearchBar from '@/components/SearchBar.vue';
import axios from 'axios';
import newActivitie from '@/images/ic_add.png'
import { Vue3Lottie } from 'vue3-lottie'

export default defineComponent({
  components: {
    SearchBar,
    Vue3Lottie,
  },
  data() {
    return {
      ApiUrl: import.meta.env.VITE_APP_API_URL,
      animationData,
      searchText: '', 
      selectedTimeInterval: '', 
      imageUrl: '', 
      activities: [],
      loading: true,
      newActivitie,
      selectedCategoryId: '', 
      categories: [ 
        { id: 2, name: 'Poverty' },
        { id: 7, name: 'Ecology' },
        { id: 8, name: 'Health' },
        { id: 9, name: 'Animals' },
        { id: 10, name: 'Food' },
      ],
    };
  },
  computed: {
    filteredActivities() {
      return this.activities.filter(activity => {
        return (
          this.isActivityInSelectedTimeInterval(activity) &&
          this.isActivityInSelectedCategory(activity) &&
          this.isActivityInSearchText(activity)
        );
      });
    },
    ...mapGetters(['getUser']),
  },
  mounted() {
    this.fetchActivities();
  },
  methods: {
    isActivityInSelectedTimeInterval(activity) {
      if (!this.selectedTimeInterval) return true;
      
      const activityStartDate = new Date(activity.start_date);
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      const thisWeekStart = new Date(today);
      thisWeekStart.setDate(today.getDate() - today.getDay());
      const thisWeekEnd = new Date(today);
      thisWeekEnd.setDate(thisWeekStart.getDate() + 6);
      const thisMonthStart = new Date(today.getFullYear(), today.getMonth(), 1);
      const thisMonthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);

      switch (this.selectedTimeInterval) {
        case 'Today':
          return activityStartDate.toDateString() === today.toDateString();
        case 'Tomorrow':
          return activityStartDate.toDateString() === tomorrow.toDateString();
        case 'This Week':
          return activityStartDate >= thisWeekStart && activityStartDate <= thisWeekEnd;
        case 'This Weekend':
          return activityStartDate.getDay() === 6 || activityStartDate.getDay() === 0;
        case 'This Month':
          return activityStartDate >= thisMonthStart && activityStartDate <= thisMonthEnd;
        default:
          return true; 
      }
    },
    isActivityInSelectedCategory(activity) {
      if (!this.selectedCategoryId) return true;
      return activity.categoriesId === this.selectedCategoryId;
    },
    isActivityInSearchText(activity) {
      if (!this.searchText) return true;
      return activity.location.toLowerCase().includes(this.searchText.toLowerCase());
    },
    filterByLocation(searchText) {
      this.searchText = searchText;
    },
    async getImageUrl(id) {
      try {             
        const response = await axios.get(`${this.ApiUrl}/api/v1/Images/GetImageBlobById/${id}`);
        this.imageUrl = `data:image/jpeg;base64,${response.data}`;
      } catch (error) {
        console.error('Error fetching image:', error);
      }
    },
    addClicked() {
      this.$router.push('/newActivitie'); 
    },
    async fetchActivities() {
      try {
        const token = this.$store.getters.getToken;
        const userId = this.getUser?.userId;
        let response = null;

        if (userId) {
        response = await fetch(`${this.ApiUrl}/api/v1/activities/all/${userId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
    } else {
      response = await fetch(`${this.ApiUrl}/api/v1/activities/all`, {
      });
    }
      
        if (!response.ok) {
          throw new Error(`Network response was not ok, status: ${response.status}`);
        }

        const data = await response.json();

        if (navigator.geolocation) {
          for (const activity of data) {
            const location = activity.location;
            const coordinates = await this.geocodeLocation(location);
            activity.latitude = coordinates.latitude;
            activity.longitude = coordinates.longitude;
          }

          navigator.geolocation.getCurrentPosition(position => {
            const userLatitude = position.coords.latitude;
            const userLongitude = position.coords.longitude;

            data.forEach(activity => {
              const activityLatitude = activity.latitude;
              const activityLongitude = activity.longitude;
              activity.distance = this.calculateDistance(userLatitude, userLongitude, activityLatitude, activityLongitude);
            });

            data.sort((a, b) => a.distance - b.distance);
            this.activities = data;
            this.filteredActivities = [...data]; 
            this.popularItems = [...data]; 
            this.recentItems = [...data]; 
          });
        } else {
          console.warn("Geolocation is not supported.");
        }
      } catch (error) {
        console.error('Erreur lors de la récupération des activités:', error);
      } finally {
        this.loading = false;
      }
    },
    async geocodeLocation(location) {
      try {
        const cleanedLocation = location.trim();
        const response = await axios.get(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURI(cleanedLocation)}`);
        const data = response.data;
        if (data && data.length > 0) {
          const firstResult = data[0];
          return { 
            latitude: parseFloat(firstResult.lat),
            longitude: parseFloat(firstResult.lon)
          };
        } else {
          throw new Error('Aucune coordonnée trouvée pour cette adresse');
        }
      } catch (error) {
        console.error('Erreur lors de la géocodage de l\'adresse:', error);
        return { latitude: 0, longitude: 0 }; 
      }
    },
    calculateDistance(lat1, lon1, lat2, lon2) {
      const R = 6371; 
      const dLat = this.toRadians(lat2 - lat1);
      const dLon = this.toRadians(lon2 - lon1);
      const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) *
                Math.sin(dLon / 2) * Math.sin(dLon / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      const d = R * c; 
      return d;
    },
    toRadians(degrees) {
      return degrees * Math.PI / 180;
    },
    goToActivitieDetails(id) {
      this.$router.push({ name: 'activitiesdetails', params: { id } });
    },
    formatDate(date) {
      return date; 
    },
  },
});
</script>


<style scoped>
.content-container {
  background-color: #fdb213;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 30px;
  overflow-y: auto;
}

.search-filter-section {
  display: flex;
  gap: 20px;
  justify-content: space-between;
  align-items: center;
  background-color: #ffe8a1;
  padding: 15px;
  border-radius: 10px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.category-picker,
.time-interval-picker {
  flex: 1;
  padding: 10px;
  font-size: 16px;
  color: #333;
  border: 1px solid #ddd;
  border-radius: 5px;
}

.search-bar {
  flex: 2;
}

.add-activity-btn {
  background-color: #fdb213;
  border: none;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.add-activity-btn img {
  width: 24px;
  height: 24px;
}

.loading {
  text-align: center;
  margin-top: 20px;
}

.section {
  padding: 20px;
  background-color: #ffe8a1;
  border-radius: 10px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.section h2 {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin-bottom: 20px;
}

.item-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.item-card {
  background-color: #fdb213;
  padding: 15px;
  border-radius: 10px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
  color: #fff;
}

.item-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.activity-image-container {
  margin-bottom: 15px;
}

.activity-image {
  width: 100%;
  height: 200px;
  object-fit: cover;
  border-radius: 10px;
}

.activity-name {
  font-size: 18px;
  font-weight: bold;
  color: #fff;
  margin-bottom: 5px;
}

.activity-date {
  font-size: 14px;
  color: #ffe8a1;
}

@media (max-width: 600px) {
  .search-filter-section {
    flex-direction: column;
    gap: 15px;
    align-items: stretch;
  }

  .add-activity-btn {
    order: -1; 
    align-self: center;
    width: 60px;
    height: 60px;
    margin-bottom: 10px; 
  }

  .add-activity-btn img {
    width: 30px;
    height: 30px;
  }

  .category-picker,
  .time-interval-picker,
  .search-bar {
    width: 100%;
    padding: 12px;
    font-size: 14px;
  }

  .item-list {
    grid-template-columns: 1fr;
    gap: 15px;
  }

  .activity-image {
    height: 150px;
  }

  .item-card {
    padding: 10px;
  }

  .section h2 {
    font-size: 20px;
    margin-bottom: 10px;
  }
}
</style>