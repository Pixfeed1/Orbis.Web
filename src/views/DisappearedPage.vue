<template>
    <div class="disappeared-page">
      <ul v-if="goneCollection.length">
        <li v-for="gone in goneCollection" :key="gone.id" class="gone-item">
          <img :src="loadUserImage(gone.imagesId)" alt="Image de l'événement" class="gone-image" />
          <div class="gone-details">
            <h2 class="gone-name">{{ gone.name }}</h2>
            <p class="gone-date">{{ formatDate(gone.eventDateTime) }}</p>
            <p class="gone-address">{{ gone.address }}</p>
          </div>
        </li>
      </ul>

      <ul v-else class="no-activities">
      <Vue3Lottie :animationData="noDataAnimation" :width="300" :height="300" />
      <p class="empty-message">It's empty here</p>
    </ul>

    </div>
  </template>
  
  <script>
  import axios from 'axios';
  import { ref } from 'vue';
  import { mapGetters } from 'vuex';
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
      };
    },
    mounted() {
      this.loadGone();
    },
    computed: {
      ...mapGetters(['getUser']),
    },
    methods: {
      async loadGone() {
        try {
          const token = this.$store.getters.getToken; 
          const userId = this.getUser.userId;
          if (!userId) return;
  
          const myLatitude = parseFloat(localStorage.getItem('MyLatitudeKey') || '0.0');
          const myLongitude = parseFloat(localStorage.getItem('MyLongitudeKey') || '0.0');

          if (myLatitude === 0.0 || myLongitude === 0.0) {
                alert('You need to activate your location');
                return;
              }
  
          const response = await axios.get(`${this.ApiUrl}/api/v1/Gone/all`, {
      headers: {
        Authorization: `Bearer ${token}`, 
      },
    });

          if (response.status === 200) {
            const goneEvents = response.data;
            //const address = await this.reverseGeocode(goneEvent.latitude, goneEvent.longitude);
            this.goneCollection = goneEvents.map(gone => ({
              ...gone,
              distance: this.calculateDistance(myLatitude, myLongitude, gone.latitude, gone.longitude),
              address: gone.address || "Address not available", 
            })).slice(0, 10);
          }
        } catch (error) {
          console.error('Error loading Gone events:', error);
        }
      },
      async reverseGeocode(myLatitude, myLongitude) {
      try {
        const coordinates = { myLatitude, myLongitude };
        const response = await Geolocation.reverseGeocode(coordinates);

        if (response.length > 0) {
          const { thoroughfare, locality, adminArea, countryName } = response[0];
          return `${thoroughfare}, ${locality}, ${adminArea}, ${countryName}`;
        }
        return 'Address not found';
      } catch (error) {
        console.error('Error during reverse geocoding:', error);
        return 'Address not found';
      }
    },
      calculateDistance(lat1, lon1, lat2, lon2) {
        const dLat = (lat2 - lat1) * (Math.PI / 180);
        const dLon = (lon2 - lon1) * (Math.PI / 180);
        const a = Math.sin(dLat / 2) ** 2 +
                  Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
                  Math.sin(dLon / 2) ** 2;
        return 6371 * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))) * 1000; 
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
          console.error('Erreur lors du chargement de l\'image:', error);
        }
        return null;
      },
      formatDate(dateString) {
        const options = { year: 'numeric', month: 'long', day: 'numeric' }; 
        return new Date(dateString).toLocaleDateString(undefined, options);
      },
    },
  });
  </script>
  
  <style scoped>
  .disappeared-page {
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
  </style>
  