<template>
  <div class="main-container">
    <ActivityIndicator v-if="isLoading" color="#404040" />

    <section class="synonym-section">
      <h2 class="section-title">Add or Update a Synonym</h2>
      <div class="synonym-inputs">
        <input v-model="newKey" placeholder="Keyword 🔑" class="input" />
        <input v-model="newValue" placeholder="Synonym 📖" class="input" />
        <button @click="addOrUpdateSynonym" class="save-button">Save 💾</button>
      </div>
    </section>

    <section class="synonym-list-section">
      <h2 class="section-title">Synonym List</h2>
      <ul class="synonym-list">
        <li v-for="(value, key) in synonyms" :key="key" class="synonym-item">
          <span class="synonym-text">{{ key }} ➡️ {{ value }}</span>
          <div class="synonym-actions">
            <button @click="editSynonym(key)" class="edit-button">Edit ✏️</button>
            <button @click="deleteSynonym(key)" class="delete-button">Delete 🗑️</button>
          </div>
        </li>
      </ul>
    </section>

    <div class="example-box">
      <h3>Phrases to define</h3>
      <ul>
      <li>The individual is armed.</li>
      <li>Followed by someone.</li>
      <li>Assault in progress</li>
      </ul>
    </div>
  </div>
</template>

  <script>
  import { defineComponent, ref } from 'vue'; 
  import { Vue3Lottie } from 'vue3-lottie';
  import axios from 'axios';
  import animationData from "@/assets/animations/SOS.json";
  import { Plugins } from '@capacitor/core';
  import { mapGetters } from 'vuex';
  import VueSpeech from 'vue-speech';
  
  const SOSCollection = ref([]);
  const { Geolocation } = Plugins;
  
  export default defineComponent({
    components: {
      Vue3Lottie,
    },
    data() {
      return {
        ApiUrl: import.meta.env.VITE_APP_API_URL,
        animationData,
        isLoading: false,
        SOSNumbersList: [],
        sosActivate: false,
        synonyms: {},
        newKey: '',
        newValue: '',
        audioFilePath: null,
        sosNumbers: []
      };
    },
    computed: {
      ...mapGetters(['getUser']),
    },
    mounted() {
      this.loadSynonymes();
    },
    methods: {
      async loadSynonymes() {
        try {
          const token = this.$store.getters.getToken; 
          const userId = this.getUser.userId;
          const response = await axios.get(`${this.ApiUrl}/api/v1/SOS/GetSynonymes/${userId}`, {
          headers: {
            Authorization: `Bearer ${token}`, 
          },
        });
  
          if (response.status === 200) {
            const synonymesList = response.data;
            this.synonyms = {};
  
            synonymesList.forEach(synonyme => {
              const keyValue = synonyme.split(':');
              if (keyValue.length === 2) {
                this.synonyms[keyValue[0].trim()] = keyValue[1].trim();
              }
            });
          } else {
            throw new Error(`Failed to load synonyms, status: ${response.status}`);
          }
        } catch (error) {
          console.error('Error loading synonyms:', error);
        }
      },
    addOrUpdateSynonym() {
    const { newKey, newValue, synonyms } = this;
  
    if (newKey && newValue) {
      this.synonyms = { ...synonyms, [newKey]: newValue };
      this.newKey = '';
      this.newValue = '';
  
      const token = this.$store.getters.getToken; 
      const userId = this.getUser.userId;
  
      const formData = new FormData();
      formData.append('id', userId);
      formData.append('word', newKey);
      formData.append('synonym', newValue);
  
      axios.post(`${this.ApiUrl}/api/v1/SOS/AddSynonymes`, formData , {
      headers: {
        Authorization: `Bearer ${token}`, 
      },
    })
        .then(response => {
          console.log('Synonym added:', response.data);
        })
        .catch(error => {
          console.error('Error adding synonym:', error);
        });
      }
    },
      editSynonym(key) {
        this.newKey = key;
        this.newValue = this.synonyms[key];
      },
      async deleteSynonym(key) {
        if (this.synonyms[key]) {
          delete this.synonyms[key];
          const userId = this.getUser.userId;
  
          try {
            const token = this.$store.getters.getToken; 
            const response = await axios.delete(
              `${this.ApiUrl}/api/v1/SOS/RemoveSynonyme/${userId}/${key}`, {
      headers: {
        Authorization: `Bearer ${token}`, 
      },
    });
  
            if (response.status === 200) {
              console.log('Synonym removed successfully');
            } else {
              throw new Error(`Failed to remove synonym, status: ${response.status}`);
            }
          } catch (error) {
            console.error('Error removing synonym:', error);
          }
        }
      },
      async getNearbyUsers(latitude, longitude) {
        const token = this.$store.getters.getToken; 
      const userId = this.getUser.userId;
    
      try {
        const response = await fetch(`${this.ApiUrl}/api/v1/SOS/GetAllUsers`, {
      headers: {
        Authorization: `Bearer ${token}`, 
      },
    });

        if (!response.ok) {
          throw new Error(`Network response was not ok, status: ${response.status}`);
        }
        const data = await response.json();
        const nearbyUsers = [];
    
        for (const user of data) {
          if (user.UserId !== userId && user.Latitude && user.Longitude) {
            const distance = this.calculateDistance(latitude, longitude, user.Latitude, user.Longitude);
            if (distance < 1000) {
              const address = await this.reverseGeocode(user.Latitude, user.Longitude);
              user.address = address;
              nearbyUsers.push(user);
            }
          }
        }
        return nearbyUsers;
      } catch (error) {
        console.error('Error fetching nearby users:', error);
        return [];
      }
    },
    calculateDistance(lat1, lon1, lat2, lon2) {
      const dLat = (lat2 - lat1) * (Math.PI / 180);
      const dLon = (lon2 - lon1) * (Math.PI / 180);
      const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      const distance = 6371 * c * 1000; 
    
      return distance;
    },
    async configureSOS() {
      let userCancelled = false;
      let numbers = this.Numbers;

      while (!userCancelled) {
        let input = prompt('Add a number for SOS', '');

        if (input === null) {
          userCancelled = true;
          break;
        }

        if (!input.startsWith('+')) {
          alert('You must put the correct format (with +)');
          continue;
        }

        if (numbers) {
          numbers += ', ';
        }
        numbers += input;
      }

      if (numbers) {
        this.Numbers = numbers;
        this.SOSNumbersList = numbers.split(', '); 
        await this.updateSOSNumber(numbers);
      }
    },
    },
  });
  </script>
  
  <style scoped>
  .main-container {
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    align-items: center;
    width: 100vw;
    height: 100vh;
    padding: 20px;
    box-sizing: border-box;
    background-color: #e73827;
    font-family: 'Arial', sans-serif;
    overflow-y: auto;
  }
  
  .example-box {
  position: fixed;
  bottom: 10px;  
  right: 20px;   
  background-color: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 15px;
  border-radius: 10px;
  width: 300px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
  z-index: 1000;
  }
  
  .example-box h3 {
    font-size: 1.2rem;
    font-weight: bold;
    margin-bottom: 10px;
    text-align: center;
  }
  
  .example-box ul {
    list-style: none;
    padding: 0;
    margin: 0;
  }
  
  .example-box li {
    margin: 5px 0;
    font-size: 1rem;
  }
  
  .sos-button {
    margin-bottom: 30px;
    background-color: #e31b23;
    color: white;
    font-weight: bold;
    padding: 12px 18px;
    border-radius: 8px;
    border: none;
    cursor: pointer;
    transition: background-color 0.3s, transform 0.2s ease-in-out;
  }
  
  .sos-button:hover {
    background-color: #d62839;
    transform: translateY(-2px);
  }
  
  .sos-button:focus {
    outline: none;
  }
  
  .sos-section, .synonym-section, .synonym-list-section {
    width: 100%;
    max-width: 800px;
    margin-bottom: 20px;
    background-color: #fff;
    padding: 20px;
    border-radius: 10px;
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
    margin-top: 15px;
  }
  
  .section-title {
    font-size: 1.6rem;
    font-weight: bold;
    margin-bottom: 15px;
    color: #333;
    text-align: center;
  }
  
  .sos-numbers, .synonym-list {
    list-style: none;
    padding: 0;
    margin: 0;
  }
  
  .sos-number-item, .synonym-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px;
    background-color: #f9f9f9;
    border: 1px solid #ddd;
    border-radius: 8px;
    margin-bottom: 12px;
    transition: background-color 0.3s;
  }
  
  .sos-number-item:hover, .synonym-item:hover {
    background-color: #f2f2f2;
  }
  
  .synonym-inputs {
    display: flex;
    flex-direction: column;
    gap: 15px;
  }
  
  .input {
    padding: 12px;
    border: 1px solid #ddd;
    border-radius: 8px;
    width: 100%;
    font-size: 14px;
    background-color: #f9f9f9;
    transition: border-color 0.3s;
  }
  
  .input:focus {
    border-color: #e73827;
    outline: none;
  }
  
  .save-button, .remove-button, .edit-button, .delete-button {
    padding: 10px 15px;
    border: none;
    border-radius: 8px;
    color: white;
    font-weight: bold;
    cursor: pointer;
    transition: background-color 0.3s;
    margin: 8px 5px;
  }
  
  .save-button {
    background-color: #38b000;
  }
  
  .save-button:hover {
    background-color: #32a000;
  }
  
  .remove-button {
    background-color: #e03131;
  }
  
  .remove-button:hover {
    background-color: #c92a2a;
  }
  
  .edit-button {
    background-color: #4dabf7;
  }
  
  .edit-button:hover {
    background-color: #339af0;
  }
  
  .delete-button {
    background-color: #e03131;
  }
  
  .delete-button:hover {
    background-color: #c92a2a;
  }
  
  .synonym-actions {
    display: flex;
    gap: 10px;
  }
  
  @media (max-width: 768px) {
    .main-container {
      padding: 10px;
    }
  
    .example-box {
      width: 250px;
      top: 20px;
    }
  
    .section-title {
      font-size: 1.4rem;
    }
  
    .sos-button {
      width: 100%;
      padding: 15px 0;
    }
  
    .synonym-actions {
      flex-direction: column;
      align-items: flex-start;
    }
  
    .edit-button, .delete-button {
      margin: 5px 0;
      width: 100%;
    }
  }
  </style>