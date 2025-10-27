<template>
  <div class="main-container">
    <div class="frame">
    <img src="/src/images/megaphone.png" class="hero-image" @click="goneClicked" alt="Megaphone">
  </div>

    <div class="alert-container">
      <h1 class="alert-title">🚨 Lost Someone? 🚨</h1>
      <p class="alert-description">
        Your child or pet has disappeared? Don't panic, we've got you covered!
      </p>
    </div>

    <div class="instruction-container">
      <p class="instruction-text">Tap on Button 📢</p>
    </div>

    <div class="button-container">
      <button @click="disappearedClicked" class="primary-button">
        Disappeared 📑
      </button>

      <button @click="enterRoom" class="secondary-button">
        Room 🔑
      </button>
    </div>

    <div v-if="validateFront" class="validation-container">
      <input
        v-model="verificationCode"
        placeholder="Enter your verification code 🔒"
        class="verification-input"
      />
      <button @click="confirmEnterRoom" class="confirm-button">
        Validate Code ✔️
      </button>
      <p v-if="verificationStatus" class="verification-status">
        {{ verificationStatus }}
      </p>
    </div>
  </div>
</template>

<script>
import { defineComponent } from 'vue';
import animationData from "@/assets/animations/Gone.json";
import { Plugins } from '@capacitor/core';
import axios from 'axios';
import { Vue3Lottie } from 'vue3-lottie';
import { mapGetters } from 'vuex';

const { Geolocation } = Plugins;

export default defineComponent({
  components: {
    Vue3Lottie,
  },
  data() {
    return {
      ApiUrl: import.meta.env.VITE_APP_API_URL,
      animationData,
      goneCollection: [],
      verificationCode: "",
      validateFront: false,
      verificationStatus: "",
      audioFilePath: null,
    };
  },
  computed: {
    ...mapGetters(['getUser']),
  },
  methods: {
    async goneClicked() {
    try {
      const token = this.$store.getters.getToken; 
    if (!token) {
    alert("You must be logged in to continue.");
    return;
    }

    const userId = this.getUser.userId;
    const response = await axios.get(`${import.meta.env.VITE_APP_API_URL}/api/v1/Users/GetUser/${userId}`, {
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
    } else {
    this.$router.push('/newgone');
    }
    } catch (error) {
    console.error("Error retrieving user:", error);
    alert("An error has occurred.");
    }
},
    async disappearedClicked() {
      this.$router.push('/disappeared');
    },
    enterRoom() {
      this.validateFront = true;
    },
    async confirmEnterRoom() {
      const gone = await this.getGoneByRoomId(this.verificationCode);
      if (gone && gone.roomId === this.verificationCode) {
        this.verificationStatus = "Code verified.";
        this.$router.push({ 
          name: "goneroom", 
          params: { 
            goneId: gone.id, 
            imageId: gone.imagesId, 
            name: gone.name, 
            informations: gone.informations 
          } 
        });
      } else {
        this.verificationStatus = "Verification code is incorrect.";
      }
    },
    async getGoneByRoomId(roomId) {
      try {
        const token = this.$store.getters.getToken; 
        const userId = this.getUser.userId;
        const response = await axios.get(`${this.ApiUrl}/api/v1/Gone/GetGoneByRoomId/${roomId}/${userId}`, {
      headers: {
        Authorization: `Bearer ${token}`, 
      },
    });
    
        return response.data; 
      } catch (error) {
        console.error("Error fetching gone by RoomId:", error);
        return null;
      }
    },
  },
});
</script>

<style scoped>
.main-container {
  background: #00A8FF;
  color: #ffffff;
  padding: 40px;
  text-align: center;
  font-family: 'Roboto', sans-serif;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.alert-container {
  text-align: center;
  margin: 20px 0;
}

.alert-title {
  font-size: 28px;
  font-weight: bold;
}

.alert-description {
  font-size: 18px;
  margin-top: 10px;
}

.instruction-container {
  margin: 20px 0;
}

.instruction-text {
  font-size: 16px;
  color: #f0f0f0;
}

.button-container {
  display: flex;
  gap: 20px;
  justify-content: center;
  flex-wrap: wrap;
}

.primary-button, .secondary-button {
  padding: 12px 20px;
  border: none;
  border-radius: 30px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.3s ease;
}

.primary-button {
  color: blue;
  width: 250px;
  height: 50px;
}

.primary-button:hover {
  transform: scale(1.05);
  box-shadow: 0 4px 10px rgba(255, 107, 107, 0.5);
}

.secondary-button {
  color: blue;
  width: 250px;
  height: 50px;
}

.secondary-button:hover {
  transform: scale(1.05);
  box-shadow: 0 4px 10px rgba(72, 199, 116, 0.5);
}

.validation-container {
  background: rgba(255, 255, 255, 0.1);
  padding: 20px;
  border-radius: 10px;
  margin-top: 30px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.verification-input {
  width: 80%;
  max-width: 400px;
  padding: 10px;
  margin: 10px 0;
  border: none;
  border-radius: 20px;
  font-size: 14px;
}

.confirm-button {
  background-color: #007bff;
  color: white;
  padding: 10px 20px;
  border: none;
  border-radius: 20px;
  font-size: 16px;
  cursor: pointer;
  transition: background-color 0.3s ease, box-shadow 0.3s ease;
}

.confirm-button:hover {
  background-color: #0056b3;
  box-shadow: 0 4px 10px rgba(0, 123, 255, 0.5);
}

.verification-status {
  font-size: 14px;
  color: #ffcc00;
  margin-top: 10px;
}

.frame {
    background-color: #FFCC00;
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

@media (max-width: 600px) {
  .button-container {
    flex-direction: row; 
    flex-wrap: wrap; 
    justify-content: center; 
    gap: 10px; 
  }

  .primary-button, .secondary-button {
    flex: 1; 
    width: 350px;
  }
}

</style>