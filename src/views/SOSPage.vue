<template>
  <div class="main-container">
    <div class="frame">
    <img src="/src/images/sos.png" class="hero-image" @click="sosClicked" alt="SOS">
</div>

    <div v-if="showConfirmationPopup" class="confirmation-popup">
  <div class="popup-content">
    <p>Are you sure you want to trigger the SOS?</p>
    <div class="popup-buttons">
      <button @click="confirmSOS" class="button-confirm">Confirm</button>
      <button @click="cancelSOS" class="button-cancel">Cancel</button>
    </div>
  </div>
</div>

    <p class="danger-message">
      🚨 Are you in danger? Is someone chasing or threatening you? Are you being attacked? 🚨
    </p>

    <p class="tap-sos-message">Tap on 🆘</p>

    <div class="button-group">
      <button @click="configureSOS" class="button-settings">Settings ⚙️</button>
      <button @click="enterRoom" class="button-room">Room 🔑</button>
    </div>

    <div v-if="validateFront" class="validate-front">
      <input v-model="verificationCode" class="input-verification" placeholder="Enter verification code 🔒" />
      <p class="verification-status">{{ verificationStatus }}</p>
      <button @click="confirmEnterRoom" class="button-validate">Validate Code ✔️</button>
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
      recognitionText: '',
      subscriptionKey: '435fb20fab574c70a7f1095a6f8d85e0',
      region: 'francecentral',
      SOSCollection: SOSCollection,
      verificationCode: "", 
      validateFront: false, 
      verificationCodeVerified: false, 
      sosId: null,
      showConfirmationPopup: false, 
    };
  },
  computed: {
    ...mapGetters(['getUser']),
  },
  mounted() {
    this.loadSynonymes();
  },
  methods: {
    async generateVerificationCode() {
      return Math.floor(100000 + Math.random() * 900000).toString();
    },
    enterRoom() {
      this.validateFront = true;
    },
    async confirmEnterRoom() {
      try {
        const sos = await this.getSOSByRoomId(this.verificationCode);

        if (sos && sos.roomId === this.verificationCode) {
          this.verificationCodeVerified = true;
          this.validateFront = true;
          this.$router.push({ name: "sosroom", params: { sosId: sos.id, userId: sos.userId } });
        } else {
          this.verificationCodeVerified = false;
          alert("Verification code is incorrect.");
        }
      } catch (error) {
        console.error("Error during room entry confirmation:", error);
      }
    },
    async configureSOS() {
      this.$router.push('/sossettings');
    },
    async getSOSByRoomId(roomId) {
      try {
        const token = this.$store.getters.getToken; 
        const userId = this.getUser.userId;
        const response = await axios.get(`${this.ApiUrl}/api/v1/SOS/GetSOSByRoomId/${roomId}/${userId}`, {
      headers: {
        Authorization: `Bearer ${token}`, 
      },
    });

        return response.data;
      } catch (error) {
        console.error("Error fetching SOS by RoomId:", error);
        return null;
      }
    },
    playAudio(audioFilePath) {
      const audio = new Audio(audioFilePath);
      audio.play();
    },
    async sosClicked() {
    try {
    const token = this.$store.getters.getToken;
    if (!token) {
    alert("You must be logged in to continue.");
    return;
    }

    const userId = this.getUser.userId;
    const response = await axios.get(`${this.ApiUrl}/api/v1/Users/GetUser/${userId}`, {
    headers: { Authorization: `Bearer ${token}` },
    });

    const user = response.data;
    if (!user) {
    alert("Error: Unable to retrieve user information.");
    return;
    }

    if (!user.accountVerified) {
    alert("Your account is not yet verified.");
    this.$router.push('/userverification');
    return;
    }

    this.showConfirmationPopup = true;
    } catch (error) {
    console.error("Error retrieving user:", error);
    alert("An error has occurred.");
    }
},
    async confirmSOS() {
    this.showConfirmationPopup = false;
    this.sosActivate = !this.sosActivate;

    if (this.sosActivate) {
      try {
        this.$refs.sos.play();
        if (navigator.geolocation) {
          this.verificationCode = this.generateVerificationCode();
          navigator.geolocation.getCurrentPosition(async position => {
            const sosMessage = {
              verificationCode: this.verificationCode,
              myLatitude: position.coords.latitude,
              myLongitude: position.coords.longitude,
              PhoneNumbers: this.SOSNumbersList
            };

            const token = this.$store.getters.getToken; 

            const response = await axios.post(
              `${this.ApiUrl}/api/v1/SOS/SendSOSMessages`,
              sosMessage,
              { headers: { 
                'Content-Type': 'application/json',  
                Authorization: `Bearer ${token}`, } }
            );

            if (response.status === 200) {
              alert(`Here is your verification code: ${this.verificationCode}`);
            } else {
              console.log("Erreur lors de l'envoi du SOS.");
            }
          });
        } else {
          console.error("Geolocation is not supported by this browser.");
        }
      } catch (error) {
        console.error('Erreur lors de l\'envoi du SOS :', error);
      }
    } else {
      this.$refs.sos.stop();
      
      const userId = this.getUser.userId;
      const currentDateTime = new Date();

      try {
        await this.logSOSEvent(userId, currentDateTime, this.myLatitude, this.myLongitude);
        
        const audioFilePath = this.audioFilePath; 
        const uploadResult = await this.uploadAudio(audioFilePath);
        
        if (uploadResult) {
          console.log("Audio uploadé avec succès.");
        } else {
          console.log("Erreur lors de l'upload de l'audio.");
        }
      } catch (error) {
        console.error("Erreur lors de la terminaison du SOS et l'upload de l'audio :", error);
      }
    }
  },
  cancelSOS() {
    this.showConfirmationPopup = false;
  },
  async uploadAudio(filePath) {
    try {
      const formData = new FormData();
      const file = new File([filePath], "recorded_audio.wav", { type: "audio/wav" });

      formData.append("audioFile", file);
      formData.append("audioFilePath", filePath);

      const token = this.$store.getters.getToken; 

      const response = await axios.post(
        `${this.ApiUrl}/api/v1/SOS/UploadAudio/${this.sosId}`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            Authorization: `Bearer ${token}`, 
          }
        }
      );

      return response.status === 200;
    } catch (error) {
      console.error('Erreur lors de l\'upload de l\'audio :', error);
      return false;
    }
  },
    async logSOSEvent(userId, dateTime, latitude, longitude) {
    const sos = {
      roomId: this.verificationCode,
      userId: userId,
      eventDateTime: dateTime,
      latitude: latitude,
      longitude: longitude
    };

    try {
      const token = this.$store.getters.getToken; 
      const response = await axios.post(`${this.ApiUrl}/api/v1/SOS`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
             Authorization: `Bearer ${token}`, 
          },
          body: JSON.stringify(sos),
        });

      if (response.status === 200) {
        const result = response.data; 
        this.sosId = result.id;
      } else {
        console.log("No");
      }
    } catch (error) {
      console.error("Error logging SOS event:", error);
    }
  },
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
    async startRecognition() {
      try {
        const { SpeechRecognition } = window;

        if (!SpeechRecognition) {
          console.error('Speech recognition not supported');
          return;
        }

        const recognition = new SpeechRecognition();
        recognition.lang = 'fr-FR';

        recognition.onresult = async (event) => {
          this.recognitionText = event.results[0][0].transcript;

          for (let key in this.synonyms) {
            if (this.recognitionText.includes(key)) {
              const myLatitude = parseFloat(localStorage.getItem('MyLatitudeKey') || '0.0');
              const myLongitude = parseFloat(localStorage.getItem('MyLongitudeKey') || '0.0');

              if (myLatitude === 0.0 || myLongitude === 0.0) {
                alert('You need to activate your location');
                return;
              }

              if (navigator.geolocation) {
              navigator.geolocation.getCurrentPosition(async position => {
                const sosMessage = {
                Synonym: this.synonyms[key],
                verificationCode: this.verificationCode,
                myLatitude: position.coords.latitude,
                myLongitude: position.coords.longitude,
                PhoneNumbers: this.SOSNumbersList
              };

              const token = this.$store.getters.getToken; 

            const response = await axios.post(
            `${this.ApiUrl}/api/v1/SOS/SendSynonymMessages`,
              sosMessage,
            { headers: { 
              'Content-Type': 'application/json',  
              Authorization: `Bearer ${token}`,  
            } }
          );
        });
      } else {
        console.error("Geolocation is not supported by this browser.");
      }
    }
  }
};

  recognition.onerror = (event) => {
    console.error('Recognition error:', event.error);
  };

  recognition.start();
} catch (error) {
  console.error('Error in speech recognition:', error);
}
    },
  },
 
});
</script>

<style scoped>
.main-container {
  background: #e93422;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px;
  font-family: 'Arial', sans-serif;
}

.sos-animation {
  margin: 20px auto;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 250px;
  height: 250px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255,255,255,0.2) 20%, transparent 80%);
  box-shadow: 0 0 15px rgba(255, 0, 0, 0.5);
  cursor: pointer;
}

.danger-message {
  color: white;
  font-size: 24px;
  margin: 20px 0 10px 0;
  text-align: center;
  font-weight: bold;
}

.tap-sos-message {
  color: #ffdddd;
  font-size: 20px;
  font-weight: bold;
  margin: 10px 0;
  text-align: center;
}

.button-group {
  display: flex;
  justify-content: center;
  gap: 15px;
  margin: 30px 0;
}

.button-settings,
.button-room {
  background-color: white;
  color: #e73827;
  width: 250px;
  height: 50px;
  border: none;
  border-radius: 25px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.button-settings:hover,
.button-room:hover {
  transform: scale(1.05);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.validate-front {
  margin: 20px 0;
  background: rgba(255, 255, 255, 0.1);
  padding: 20px;
  border-radius: 10px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  width: 80%;
  max-width: 400px;
}

.input-verification {
  width: 100%;
  padding: 10px;
  margin-bottom: 15px;
  border: 2px solid #ffffff;
  border-radius: 5px;
  background: rgba(255, 255, 255, 0.2);
  color: white;
  font-size: 16px;
}

.input-verification::placeholder {
  color: #ffffffaa;
}

.verification-status {
  color: #28a745;
  text-align: center;
  font-size: 14px;
}

.button-validate {
  background-color: #28a745;
  color: white;
  width: 100%;
  height: 40px;
  border-radius: 20px;
  border: none;
  cursor: pointer;
  font-size: 16px;
  font-weight: bold;
  transition: background-color 0.2s ease, transform 0.2s ease;
}

.button-validate:hover {
  background-color: #218838;
  transform: scale(1.05);
}

@media (max-width: 600px) {
  .danger-message {
    font-size: 18px;
  }

  .tap-sos-message {
    font-size: 16px;
  }

  .sos-animation {
    width: 200px;
    height: 200px;
  }

  .button-settings,
  .button-room {
    width: 150px;
    height: 45px;
    font-size: 14px;
  }

  .validate-front {
    padding: 15px;
  }

  .input-verification {
    font-size: 14px;
  }

  .button-validate {
    font-size: 14px;
    height: 35px;
  }
}

.confirmation-popup {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: white;
  padding: 20px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  border-radius: 8px;
  z-index: 1000;
  text-align: center;
}

.popup-content p {
  margin-bottom: 15px;
}

.popup-buttons {
  display: flex;
  justify-content: center;
  gap: 10px;
}

.button-confirm {
  background: #27ae60;
  color: white;
  padding: 10px 20px;
  border: none;
  border-radius: 5px;
  cursor: pointer;
}

.button-cancel {
  background: #e74c3c;
  color: white;
  padding: 10px 20px;
  border: none;
  border-radius: 5px;
  cursor: pointer;
}

.frame {
    background-color: white;
    padding: 30px;
    margin: 20px auto; 
    border-radius: 100px;
    box-shadow: none;
    display: inline-block;
}

.hero-image {
    height: 130px;
    width: 130px;
    cursor: pointer;
}

</style>