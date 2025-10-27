<template>
  <div class="gone-page">
    <div v-if="loading" class="loading">
      <Vue3Lottie :animationData="animationData" :width="200" :height="200" />
    </div>

    <div v-else-if="!goneCollection.length">
      <Vue3Lottie :animationData="noDataAnimation" :width="300" :height="300" />
      <p class="empty-message">It's empty here</p>
    </div>

    <ul v-else>
      <li v-for="gone in goneCollection" :key="gone.id" class="gone-item">
        <img :src="gone.imageSource" alt="Event Image" class="gone-image" />
        <div class="gone-details">
          <h2 class="gone-name">{{ gone.name }}</h2>
          <button @click="foundClicked(gone)" class="found-button">Found?</button>
        </div>
      </li>
    </ul>
  </div>
</template>
  
  <script>
  import axios from 'axios';
  import { ref } from 'vue';
  import { defineComponent } from 'vue';
  import animationData from "@/assets/animations/loading.json";
  import noDataAnimation from "@/assets/animations/Empty.json";
  import { Vue3Lottie } from 'vue3-lottie'
  import { mapGetters } from 'vuex';
  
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
  
          const response = await axios.get(`${this.ApiUrl}/api/v1/Gone/GetGoneByUser/${userId}`, {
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
      async foundClicked(gone) { 
        const confirmed = confirm('Are you sure you found this item?');
        if (confirmed) {
          this.goneCollection.value = this.goneCollection.value.filter(item => item.id !== gone.id);
          await this.deleteGone(gone.id);
        }
      },
      async deleteGone(goneId) {
        try {
          const token = this.$store.getters.getToken; 
          await axios.delete(`${this.ApiUrl}/api/v1/Gone/${goneId}`, {
          headers: {
            Authorization: `Bearer ${token}`, 
          },
        });

        } catch (error) {
          console.error('Error deleting gone event:', error);
        }
      },
    },
  });
  </script>
  
  <style scoped>
.gone-page {
  background: linear-gradient(135deg, #2a2a72, #009ffd);
  color: white;
  padding: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  min-height: 100vh;
  justify-content: flex-start;
}

.gone-item {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
  padding: 15px;
  background-color: #2d2b2b;
  border-radius: 12px;
  width: 500px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.2);
  transition: transform 0.2s ease-in-out;
}

.gone-item:hover {
  transform: scale(1.05);
}

.gone-image {
  height: 120px;
  width: 120px;
  margin-right: 20px;
  border-radius: 10px;
  object-fit: cover;
}

.gone-details {
  flex-grow: 1;
  text-align: left;
}

.gone-name {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 10px;
}

.found-button {
  background-color: #f39c12;
  color: white;
  border: none;
  padding: 10px 20px;
  font-size: 16px;
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0.3s, transform 0.2s;
}

.found-button:hover {
  background-color: #e67e22;
  transform: scale(1.05);
}

.no-sos-message {
  font-size: 18px;
  font-weight: bold;
  color: white;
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

@media (max-width: 768px) {
  .gone-item {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
  padding: 15px;
  background-color: #2d2b2b;
  border-radius: 12px;
  width: 350px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.2);
  transition: transform 0.2s ease-in-out;
}
}
</style>