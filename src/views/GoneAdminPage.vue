<template>
    <div class="gone-page">
      <div v-if="loading" class="loading">
      <Vue3Lottie :animationData="animationData" :width="200" :height="200" />
    </div>

        <div class="filter-container">
        <select v-model="sortOption" @change="filterSOS" class="sort-dropdown">
          <option value="mostReported">Most Reported</option>
          <option value="leastReported">Least Reported</option>
        </select>
      </div>

      <ul v-if="!loading">
      <ul v-if="goneCollection.length">
        <li v-for="gone in goneCollection" :key="gone.id" class="gone-item">
          <img :src="gone.imageSource" alt="Event Image" class="gone-image" />
          <div class="gone-details">
            <h2 class="gone-name">{{ gone.name }}</h2>
            <button @click="enterRoom(gone.id, gone.userId)" class="button-room">Room 🔑</button>
          </div>
        </li>
      </ul>
      <ul v-else class="no-gone-animation">
      <Vue3Lottie :animationData="noDataAnimation" :width="300" :height="300" />
      <p class="empty-message">It's empty here</p>
    </ul>
      </ul>
    </div>
  </template>
  
  <script>
  import axios from 'axios';
  import { ref } from 'vue';
  import { mapGetters } from 'vuex'; 
  import { useRouter } from 'vue-router';
  import { defineComponent } from 'vue';
  import animationData from "@/assets/animations/loading.json";
  import noDataAnimation from "@/assets/animations/Empty.json";
  import { Vue3Lottie } from 'vue3-lottie'
  
  export default defineComponent({
  components: {
    Vue3Lottie,
  },
    data() {
      return {
        ApiUrl: import.meta.env.VITE_APP_API_URL,
        goneCollection: [], 
        noDataAnimation,
        animationData,
        loading: true,
      };
    },
    mounted() {
      this.loadGoneByUser();
    },
    computed: {
      ...mapGetters(['getUser']),
    },
    methods: {
      async loadGoneByUser() {
        try {
          const token = this.$store.getters.getToken; 
          const userId = this.getUser.userId;
          if (!userId) return;
  
          const response = await axios.get(`${this.ApiUrl}/api/v1/Gone/all`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

          if (response.status === 200) {
            const goneEvents = response.data;
            this.goneCollection = await Promise.all(goneEvents.map(async gone => {
            const imageSource = await this.loadUserImage(gone.imagesId);
            return { ...gone, imageSource };
            }));
          }
        } catch (error) {
          console.error('Error loading gone events:', error);
        } finally {
            this.loading = false;
        }
      },
      async loadUserImage(imageId) { 
        if (imageId === 0) return null;
  
        try {
          const token = this.$store.getters.getToken; 
          const response = await axios.get(`${this.ApiUrl}/api/v1/Images/GetImageBlobById/${imageId}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });

          if (response.status === 200) {
            return `data:image/jpeg;base64,${response.data}`;
          }
        } catch (error) {
          console.error('Error loading image:', error);
        }
      },
      async filterGone() {
      let filtered = sosCollection.value;

      if (searchQuery.value) {
        filtered = filtered.filter(sos =>
          sos.address.toLowerCase().includes(searchQuery.value.toLowerCase())
        );
      }

      if (sortOption.value === 'mostReported') {
        filtered = filtered.sort((a, b) => b.reporting - a.reporting);
      } else if (sortOption.value === 'leastReported') {
        filtered = filtered.sort((a, b) => a.reporting - b.reporting);
      }

      filteredSOSCollection.value = filtered;
    },
      async enterRoom (id, userId) {
      try {
        this.$router.push({ name: 'goneroom', params: { goneId: id, userId } });
      } catch (error) {
        alert(`Unable to enter the room: ${error.message}`);
      }
    }
    },
  });
  </script>
  
  <style scoped>
    .gone-page {
    background: #00A8FF;
    color: white;
    padding: 20px;
    display: flex;
    flex-direction: column;
    align-items: center; 
    text-align: center; 
  }

  .gone-item {
    display: flex;
    align-items: center;
    margin-bottom: 15px;
  }
  
  .gone-image {
    height: 100px;
    width: 100px;
    margin-right: 15px;
  }
  
  .gone-details {
    flex-grow: 1;
  }
  
  .found-button {
    background-color: darkorange;
    color: white;
    border: none;
    padding: 5px 10px;
    cursor: pointer;
  }
  
  .found-button:hover {
    opacity: 0.8;
  }

  .search-bar {
  padding: 10px;
  width: 100%;
  margin-bottom: 15px;
  border-radius: 5px;
}

.sort-dropdown {
  padding: 10px;
  width: 100%;
  margin-bottom: 15px;
  border-radius: 5px;
}

.no-gone-animation {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

  </style>
  