<template>
  <div class="content-container">
    <div class="search-filter-section">
      <input v-model="searchText" @input="filteredClean" type="text" placeholder="Search" class="search-bar" />

      <button class="add-activity-btn" @click="addClicked">
        <img :src="newClean" alt="Add Icon" />
      </button>
    </div>

    <div v-if="loading" class="loading">
      <Vue3Lottie :animationData="animationData" :width="200" :height="200" />
    </div>

    <div v-if="!loading" class="section popular-section">
      <h2>Popular</h2>
      <div class="item-list">
        <div v-for="item in filteredClean" :key="item.id" class="item-card" @click="goToCleanDetails(item.id)">
          <div v-if="item.images.blob" class="activity-image-container">
            <img :src="`data:image/jpeg;base64,${item.images.blob}`" alt="Clean Image" class="activity-image" />
          </div>
          <p class="activity-name">{{ item.name }}</p>
        </div>
      </div>
    </div>

    <div v-if="!loading" class="section recent-section">
      <h2>Recent</h2>
      <div class="item-list">
        <div v-for="item in filteredClean" :key="item.id" class="item-card" @click="goToCleanDetails(item.id)">
          <div v-if="item.images.blob" class="activity-image-container">
            <img :src="`data:image/jpeg;base64,${item.images.blob}`" alt="Clean Image" class="activity-image" />
          </div>
          <p class="activity-name">{{ item.name }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex';
import { defineComponent } from 'vue';
import { Vue3Lottie } from 'vue3-lottie';
import animationData from "@/assets/animations/loading.json";
import SearchBar from '@/components/SearchBar.vue';
import axios from 'axios';
import newClean from '@/images/ic_add.png';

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
      clean: [],
      loading: true,
      newClean,
      popularItems: [],
      recentItems: [],
    };
  },
  computed: {
    filteredClean() {
      return this.clean.filter(clean => {
        return this.isCleanInSearchText(clean);
      });
    },
    ...mapGetters(['getUser']),
  },
  mounted() {
    this.fetchClean();
  },
  methods: {
    isCleanInSearchText(clean) {
      if (!this.searchText) return true;
      return clean.location.toLowerCase().includes(this.searchText.toLowerCase());
    },
    filterByLocation(searchText) {
      this.searchText = searchText;
    },
    async fetchClean() {
      try {
        const token = this.$store.getters.getToken;
        const userId = this.getUser?.userId;
        let response = null;

        if (userId) {
      response = await fetch(`${this.ApiUrl}/api/v1/clean/all/${userId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
    } else {
      response = await fetch(`${this.ApiUrl}/api/v1/clean/all`, {
      });
    }

        if (!response.ok) {
          throw new Error(`Network response was not ok, status: ${response.status}`);
        }

        const firstData = await response.json();

        const data = firstData.filter(clean => clean.isCleaned === false && clean.onChecking === false);

        if (navigator.geolocation) {
          for (const clean of data) {
            const location = clean.location;
            const coordinates = await this.geocodeLocation(location);
            clean.latitude = coordinates.latitude;
            clean.longitude = coordinates.longitude;
          }

          navigator.geolocation.getCurrentPosition(position => {
            const userLatitude = position.coords.latitude;
            const userLongitude = position.coords.longitude;

            data.forEach(clean => {
              const cleanLatitude = clean.latitude;
              const cleanLongitude = clean.longitude;
              clean.distance = this.calculateDistance(userLatitude, userLongitude, cleanLatitude, cleanLongitude);
            });

            data.sort((a, b) => a.distance - b.distance);
            this.clean = data;
            this.filteredClean = [...data]; 
            this.popularItems = [...data]; 
            this.recentItems = [...data]; 
          });
        } else {
          console.warn("Geolocation is not supported.");
        }
      } catch (error) {
        console.error('Error fetching clean data:', error);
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
    goToCleanDetails(id) {
      this.$router.push({ name: 'cleandetails', params: { id } });
    },
    addClicked() {
      this.$router.push('/newclean');
    },
  },
});
</script>

<style scoped>
.content-container {
  background-color: #34CF1D;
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
  background-color: #d4f1c3;
  padding: 15px;
  border-radius: 10px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.search-bar {
  flex: 1;
  padding: 10px;
  font-size: 16px;
  color: #333;
  border: 1px solid #ddd;
  border-radius: 5px;
}

.add-activity-btn {
  background-color: #34CF1D;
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
  background-color: #d4f1c3;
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
  background-color: #34CF1D;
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
</style>