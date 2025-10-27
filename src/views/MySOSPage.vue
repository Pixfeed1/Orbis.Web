<template>
  <div class="sos-page">
    <audio ref="audioPlayer" v-if="isAudioVisible" :src="currentAudioSource" controls @ended="onAudioEnded" class="audio-player"></audio>

    <ul v-if="sosCollection.length" class="sos-list">
      <li v-for="sos in sosCollection" :key="sos.id" class="sos-item">
        <div class="sos-details">
          <p class="event-date">{{ sos.eventDateTime }}</p>
          <p class="address">{{ sos.address }}</p>
          <p class="audio-file">{{ sos.audioFilePath }}</p>
          <button @click="playAudio(sos.audioFilePath)" class="play-audio-button">Play Audio</button>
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
import { defineComponent } from 'vue';
import axios from 'axios';
import { Vue3Lottie } from 'vue3-lottie';
import animationData from "@/assets/animations/loading.json";
import noDataAnimation from "@/assets/animations/Empty.json";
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
      sosCollection: [],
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
        const userId = this.getUser?.userId;
        if (!userId) return;

        const response = await axios.get(`${this.ApiUrl}/api/v1/SOS/GetSOSByUser/${userId}`, {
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
  async playAudio(audioFilePath) {
  if (!audioFilePath) {
    alert('Invalid audio file path.');
    return;
  }

  const fullAudioUrl = audioFilePath.startsWith('http') 
    ? audioFilePath 
    : `${this.ApiUrl}${audioFilePath}`;

  this.currentAudioSource = fullAudioUrl;
  this.isAudioVisible = true;

  this.$nextTick(() => {
    const audioPlayer = this.$refs.audioPlayer;
    if (audioPlayer) {
      audioPlayer.load(); 
      audioPlayer.play().catch(error => {
        console.error('Playback error:', error);
        alert('Unable to play audio.');
      });
    }
  });
},
    onAudioEnded() {
      this.isAudioVisible = false;
    },
  },
});
</script>

<style scoped>
.sos-page {
  background: linear-gradient(135deg, #f85032, #e73827);
  padding: 20px;
  font-family: Arial, sans-serif;
  text-align: center;
  min-height: 100vh;
  display: flex; 
  flex-direction: column; 
  justify-content: flex-start; 
  color: red; 
}

.audio-player {
  margin-bottom: 20px;
  width: 100%;
  max-width: 600px;
  border: 2px solid white;
  border-radius: 10px;
}

.sos-list {
  list-style-type: none;
  padding: 0;
  margin: 0;
}

.sos-item {
  background-color: white;
  color: red; 
  margin-bottom: 15px;
  padding: 15px;
  border-radius: 10px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s;
}

.sos-item:hover {
  transform: scale(1.02);
}

.sos-details {
  text-align: left;
}

.event-date, .address, .audio-file {
  color: red; 
  margin: 5px 0;
  font-size: 14px;
}

.play-audio-button {
  background-color: red;
  color: white;
  border: none;
  padding: 8px 15px;
  border-radius: 5px;
  font-weight: bold;
  cursor: pointer;
  transition: background-color 0.3s, transform 0.2s;
}

.play-audio-button:hover {
  background-color: #ffcccc;
  transform: scale(1.05);
}

.no-sos-message {
  font-size: 18px;
  font-weight: bold;
  color: red; 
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