<template>
  <div class="main-container">
    <header class="header-section">
      <h1 class="header-title">Send Your Alert</h1>
      <p class="header-subtitle">Fill in the details to alert nearby responders</p>
    </header>

    <div class="input-section">
      <input
        v-model="name"
        class="input-field"
        placeholder="Enter your name"
        type="text"
      />
      <textarea
        v-model="informations"
        class="input-field textarea"
        placeholder="Enter missing details"
        rows="5"
      ></textarea>
    </div>

    <div class="image-upload-section">
      <label for="image" class="image-upload">
        <img
          v-if="selectedImage"
          :src="selectedImageURL"
          alt="Selected Image"
          class="preview-image"
        />
        <span v-else>
          <img
            src="/src/images/camera.png"
            alt="Upload Image"
            class="upload-icon"
          />
        </span>
      </label>
      <input
        type="file"
        id="image"
        @change="handleImageChange"
        accept="image/*"
        style="display: none;"
      />
    </div>

    <div class="button-container">
      <button v-if="!isAlertActive" @click="goneClicked" class="button alert-button">
        New Alert
      </button>
    </div>
  </div>
</template>
  
  <script>
  import { defineComponent } from 'vue';
  import animationData from "@/assets/animations/Gone.json";
  import { Plugins } from '@capacitor/core';
  import axios from 'axios';
  import { Vue3Lottie } from 'vue3-lottie'
  import { mapGetters } from 'vuex';

  const { Geolocation, Modals, Storage } = Plugins;
  
  export default defineComponent({
    components: {
      Vue3Lottie,
    },
    data() {
      return {
        ApiUrl: import.meta.env.VITE_APP_API_URL,
        animationData,
        isLoading: false,
        GoneActivate: false,
        userConfirmed: false,
        audioFilePath: null,
        audioManager: null,
        filePath: '',
        audioRecorder: null,
        name: "",
        informations: "", 
        selectedImage: null,
        selectedImageURL: null,
        goneId: null,
        verificationCode: "", 
        imageId: null,
        isAlertActive: false 
      };
    },
    computed: {
    ...mapGetters(['getUser']),
  },
    methods: {
      async goneClicked() {
        const token = this.$store.getters.getToken;
        this.GoneActivate = !this.GoneActivate;
        this.isAlertActive = true;
  
        if (this.GoneActivate) {
          try {
            this.imageId = await this.uploadImage();
            this.verificationCode = await this.generateVerificationCode();
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(position => {
          const goneMessage = {
            verificationCode: this.verificationCode,
            myLatitude: position.coords.latitude,
            myLongitude: position.coords.longitude,
            name: this.name,
            informations: this.informations,
            imagesId: this.imageId
          };

              const myLatitude = position.coords.latitude;
              const myLongitude = position.coords.longitude;

              if (myLatitude === 0.0 || myLongitude === 0.0) {
                alert('You need to activate your location');
                return;
              }

              const userId = this.getUser.userId;
              const currentDateTime = new Date();

           this.logGoneEvent(userId, currentDateTime, myLatitude, myLongitude);

          fetch(`${this.ApiUrl}/api/v1/Gone/SendGoneMessages`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(goneMessage)
          })
          .then(response => {
            if (!response.ok) {
              throw new Error(`Failed to send SOS messages, status: ${response.status}`);
            }
            alert(`Here is your verification code: ${this.verificationCode}`);
            return response.json();
          })
          .then(responseData => {
            console.log('SOS messages sent successfully:', responseData);
          })
          .catch(error => {
            console.error('Error sending SOS messages:', error);
          });
        });
      } else {
        console.error("La géolocalisation n'est pas supportée par ce navigateur.");
      }
    } catch (error) {
      console.error('Error sending SOS messages:', error);
    }
  } else {
  }
},
async generateVerificationCode() {
      return Math.floor(100000 + Math.random() * 900000).toString();
    },
async logGoneEvent(userId, dateTime, latitude, longitude) {
    const gone = {
      RoomId: this.verificationCode,
      UserId: userId,
      eventDateTime: dateTime,
      latitude: latitude,
      longitude: longitude,
      name: this.name,
      informations: this.informations,
      ImagesId: this.imageId,
      reporting: 0
    };

    try {
      const token = this.$store.getters.getToken;
      const response = await axios.post(`${this.ApiUrl}/api/v1/Gone`, gone, {
      headers: {
        'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
      }
    });

      if (response.status === 200) {
        const result = response.data; 
        this.goneId = result.id;
      } else {
        console.log("No");
      }
    } catch (error) {
      console.error("Error logging SOS event:", error);
    }
  },
async uploadImage() {
      try {
        const data = {
          "id": 0,
          "category_id": 2,
          "blob": this.selectedImageURL.split(',')[1]
        }

        const token = this.$store.getters.getToken;
        const response = await axios.post(`${this.ApiUrl}/api/v1/Images`, data,{
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
        return response.data.id;
      } catch (error) {
        console.error('Error uploading image:', error);
        throw error;
      }
    },
  handleImageChange(event) {
      const file = event.target.files[0];

      this.selectedImage = file;

      const reader = new FileReader();
      reader.onload = () => {
        this.selectedImageURL = reader.result;
      };
      reader.readAsDataURL(file);
    },
    },
  });
  </script>
  
  <style scoped>
.main-container {
  background: linear-gradient(135deg, #2a2a72, #009ffd);
  color: white;
  min-height: 100vh;
  padding: 30px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  font-family: "Roboto", sans-serif;
}

.header-section {
  text-align: center;
  margin-bottom: 30px;
}

.header-title {
  font-size: 28px;
  font-weight: bold;
  margin-bottom: 10px;
}

.header-subtitle {
  font-size: 16px;
  color: #d1d1d1;
}

.input-section {
  width: 100%;
  max-width: 400px;
  margin-bottom: 20px;
}

.input-field {
  width: 100%;
  padding: 12px 15px;
  margin-bottom: 15px;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  background-color: rgba(255, 255, 255, 0.1);
  color: white;
}

.input-field::placeholder {
  color: #c9c9c9;
}

.textarea {
  height: 120px;
  resize: none;
}

.image-upload-section {
  margin: 20px 0;
  text-align: center;
}

.upload-icon {
  width: 120px;
  height: 120px;
  object-fit: cover;
  cursor: pointer;
  border-radius: 50%;
  display: inline-block;
}

.upload-text {
  color: #d1d1d1;
  margin-top: 10px;
  font-size: 14px;
}

.preview-image {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid white;
}

.button-container {
  width: 100%;
  text-align: center;
}

.button {
  width: 300px;
  height: 50px;
  margin: 15px 0;
  border: none;
  border-radius: 25px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease-in-out;
}

.alert-button {
  background-color: blue;
  color: white;
}

.alert-button:hover {
  background-color: #ff0000;
}

.stop-button {
  background-color: #4d4d4d;
  color: white;
}

.stop-button:hover {
  background-color: #2a2a2a;
}
</style>
