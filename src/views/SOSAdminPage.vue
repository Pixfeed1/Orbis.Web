<template>
    <div class="sos-page" :style="{ backgroundColor: isDarkMode ? '#F11F0E' : '#F11F0E' }">
      
      <div class="filter-container">
        <input
          v-model="searchQuery"
          @input="filterSOS"
          placeholder="Search by address"
          class="search-bar"
        />
        
        <select v-model="sortOption" @change="filterSOS" class="sort-dropdown">
          <option value="mostReported">Most Reported</option>
          <option value="leastReported">Least Reported</option>
        </select>
      </div>
      
      <audio ref="audioPlayer" v-if="isAudioVisible" :src="currentAudioSource" controls @ended="onAudioEnded"></audio>
      
      <ul v-if="filteredSOSCollection.length">
        <li v-for="sos in filteredSOSCollection" :key="sos.id" class="sos-item">
          <div class="sos-details">
            <p class="event-date">{{ sos.eventDateTime }}</p>
            <p class="address">{{ sos.address }}</p>
            <p class="audio-file">{{ sos.audioFilePath }}</p>
            <p class="reportings">Reportings: {{ sos.reportings }}</p>
            <button @click="playAudio(sos.audioFilePath)" class="play-audio-button">Play Audio</button>
            <button @click="enterRoom(sos.id, sos.userId)" class="button-room">Room 🔑</button>
          </div>
        </li>
      </ul>
      <ul v-else class="no-sos-animation">
      <Vue3Lottie :animationData="noDataAnimation" :width="300" :height="300" />
      <p class="empty-message">It's empty here</p>
    </ul>
    </div>
  </template>  

<script>
import { defineComponent } from 'vue';
import axios from 'axios';
import { mapGetters } from 'vuex';
import { useRouter } from 'vue-router';
import { Vue3Lottie } from 'vue3-lottie';
import animationData from "@/assets/animations/loading.json";
import noDataAnimation from "@/assets/animations/Empty.json";

export default defineComponent({
  components: {
    Vue3Lottie,
  },
  data() {
    return {
      ApiUrl: import.meta.env.VITE_APP_API_URL,
      animationData,
      noDataAnimation,
      sosCollection: [],
      filteredSOSCollection: [],
      searchQuery: '',
      sortOption: 'mostReported',
      currentAudioSource: '',
      isAudioVisible: false,
    };
  },
  computed: {
    ...mapGetters(['getUser']),
  },
  mounted() {
    this.loadSOSByUser();
  },
  methods: {
    async loadSOSByUser() {
      try {
        const token = this.$store.getters.getToken;
        const userId = this.getUser.userId;
        if (!userId) return;

        const response = await axios.get(`${this.ApiUrl}/api/v1/SOS/all`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.status === 200) {
          const sosEvents = response.data;
          for (const sos of sosEvents) {
            sos.address = await this.getAddress(sos.latitude, sos.longitude);
            this.sosCollection.push(sos);
          }
          this.filterSOS();
        }
      } catch (error) {
        console.error('Error loading SOS events:', error);
      }
    },

    async getAddress(myLatitude, myLongitude) {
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

    playAudio(audioFilePath) {
      if (!audioFilePath) {
        alert('Audio file path is empty or invalid.');
        return;
      }

      try {
        this.currentAudioSource = audioFilePath;
        this.isAudioVisible = true;
        this.$refs.audioPlayer.play();
      } catch (error) {
        alert(`Unable to play audio: ${error.message}`);
      }
    },

    enterRoom(id, userId) {
      try {
        this.$router.push({ name: 'sosroom', params: { sosId: id, userId } });
      } catch (error) {
        alert(`Unable to enter the room: ${error.message}`);
      }
    },

    filterSOS() {
      let filtered = this.sosCollection;

      if (this.searchQuery) {
        filtered = filtered.filter(sos =>
          sos.address.toLowerCase().includes(this.searchQuery.toLowerCase())
        );
      }

      if (this.sortOption === 'mostReported') {
        filtered = filtered.sort((a, b) => b.reporting - a.reporting);
      } else if (this.sortOption === 'leastReported') {
        filtered = filtered.sort((a, b) => a.reporting - b.reporting);
      }

      this.filteredSOSCollection = filtered;
    },
  },
});
</script>


<style scoped>
.sos-page {
  padding: 20px;
  color: white;
}

.sos-item {
  background-color: #e93422;
  margin-bottom: 15px;
  padding: 10px;
}

.event-date {
  color: white;
}

.address {
  color: white;
}

.audio-file {
  color: white;
}

.play-audio-button {
  background-color: white;
  color: red;
  border: none;
  padding: 5px 10px;
  cursor: pointer;
}

.play-audio-button:hover {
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

.no-sos-animation {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

</style>
