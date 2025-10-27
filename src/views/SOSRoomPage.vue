<template>
  <div class="sos-container">
    <div v-if="isLoading" class="loader">Loading...</div>

    <div class="info-banner">
      <img :src="sosImageSource" class="avatar" />
      <div class="info-text">
        <h2>{{ name }}</h2>
        <p>{{ address }}</p>
      </div>
      <img src="/src/images/location.png" class="icon location-icon" @click="goToMap" />
      <img src="/src/images/flag.png" class="icon report-icon" @click="reportItem" />
    </div>

    <div class="messages-container">
      <ul class="messages-list">
        <li
          v-for="message in messagesList"
          :key="message.id"
          :class="['message-item', { 'my-message': message.isCurrentUserMessage }]"
        >
          <div class="message-content-wrapper">
            <img
              v-if="!message.isCurrentUserMessage"
              :src="message.profileImageSource"
              class="profile-image"
            />

            <div class="message-details">
              <div class="message-header">
                <span class="username">{{ message.userName }}</span>
                <div class="message-actions">
                  <img
                    src="/src/images/flag.png"
                    class="action-icon"
                    v-if="!message.isCurrentUserMessage"
                    @click="reportUser(message.userId)"
                  />
                  <img
                    src="/src/images/delete.png"
                    class="action-icon"
                    v-if="message.isCurrentUserMessage"
                    @click="deleteMessage(message.id)"
                  />
                </div>
              </div>

              <div class="message-bubble">
                <span class="message-text">{{ message.content }}</span>

                <img
                  v-if="message.attachmentImageSource"
                  :src="message.attachmentImageSource"
                  class="attachment-image"
                />

                <button
                  v-if="message.audioFilePath"
                  @click="playAudio(message.audioFilePath, message.id)"
                  class="play-audio-button"
                >
                  ▶ Play Audio
                </button>
              </div>
            </div>
          </div>

          <audio
            ref="audioPlayer"
            :data-id="message.id"
            :src="currentAudioSource === message.audioFilePath ? message.audioFilePath : ''"
            controls
            v-if="isAudioVisible && currentAudioSource === message.audioFilePath"
            @ended="onAudioEnded"
          />
        </li>
      </ul>
    </div>
    
    <div class="message-send-bar">
      <div class="message-input-wrapper">
        <input
          v-model="messageToSend"
          type="text"
          placeholder="Write a message..."
          class="message-input"
        />
      </div>

      <div class="action-icons">
        <img
          src="/src/images/sendmessage.png"
          class="send-icons"
          @click="sendMessage"
          title="Envoyer"
        />

         <div class="file-uploads">
      <label for="image" class="upload-container">
        <img v-if="selectedImage" :src="selectedImageURL" alt="Selected" class="upload-icon" />
        <img v-else src="/src/images/camera.png" alt="Upload" class="upload-icon" />
      </label>
      <input type="file" id="image" @change="handleImageChange" accept="image/*" hidden />
      <input type="file" id="audio" accept="audio/*" @change="handleAudioUpload" hidden />
    </div>

    <button @click="toggleRecording" class="record-button">
      {{ isRecording ? '⏹ Stop Recording' : '🎤 Start Recording' }}
    </button>
    <div v-if="isRecording" class="recording-progress"></div>
    <audio v-if="audioUrl" controls :src="audioUrl"></audio>
    
      </div>
    </div>
  </div>
</template>


<script>
import axios from 'axios';
import { HubConnectionBuilder } from '@microsoft/signalr';
import { mapGetters } from 'vuex';

export default {
    data() {
        return {
            ApiUrl: import.meta.env.VITE_APP_API_URL,
            messagesList: [],
            messageToSend: '',
            isLoading: false,
            sosImageSource: '',
            address: '',
            sosId: null,
            userId: null,
            hubConnection: null,
            map: null,  
            directionsService: null, 
            directionsRenderer: null, 
            imageFile: null,
            audioFile: null,
            selectedImage: null,
            selectedImageURL: null,
            isRecording: false,
            audioBlob: null,
            audioUrl: null,
            mediaRecorder: null,
            audioFile: null,
            isAudioVisible: false,
            currentAudioSource: '',
      };
    },
    computed: {
      ...mapGetters(['getUser']),
    },
    async created() {
        this.sosId = this.$route.params.sosId; 
        this.userId = this.getUser.userId;
        await this.getSOSDetails(this.sosId);
        await this.displayMessages(this.sosId);
        await this.loadProfileImageAsync(this.userId);
        await this.connectToHub();
        await this.initMap();
    },
    methods: {
      goToMap() {
  this.$router.push({
    path: '/soslocation',
    query: {
      lat: this.sosLatitude,
      lng: this.sosLongitude
    }
    });
  },
      async playAudio(audioFilePath, messageId) {
  if (!audioFilePath) {
    alert('Invalid audio file path.');
    return;
  }

  const fullAudioUrl = audioFilePath.startsWith('http') 
    ? audioFilePath 
    : `${this.ApiUrl}${audioFilePath}`;

  if (this.currentAudioSource === fullAudioUrl) {
    this.isAudioVisible = !this.isAudioVisible;
  } else {
    this.currentAudioSource = fullAudioUrl;
    this.isAudioVisible = true;
  }

  this.$nextTick(() => {
    const audioPlayer = this.$refs.audioPlayer.find(
      (audio) => audio.dataset.id == messageId
    );

    if (audioPlayer) {
      audioPlayer.pause();
      audioPlayer.load();
      audioPlayer.play().catch(error => {
        console.error('Playback error:', error);
        alert('Unable to play audio.');
      });

      audioPlayer.addEventListener('ended', this.onAudioEnded);
    }
  });
},
  onAudioEnded() {
    this.isAudioVisible = false;
    this.currentAudioSource = "";
  },
    async toggleRecording() {
      if (this.isRecording) {
        this.mediaRecorder.stop();
        this.isRecording = false;
      } else {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        this.mediaRecorder = new MediaRecorder(stream);

        this.mediaRecorder.ondataavailable = (event) => {
          this.audioBlob = event.data;
          this.audioUrl = URL.createObjectURL(this.audioBlob);
        };

        this.mediaRecorder.start();
        this.isRecording = true;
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
    async uploadImage() {
      try {
        const token = this.$store.getters.getToken;
        const data = {
          id: 0,
          category_id: 2,
          blob: this.selectedImageURL.split(',')[1],
        };

        const response = await axios.post(`${this.ApiUrl}/api/v1/Images`, data, {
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
    handleAudioUpload(event) {
      const file = event.target.files[0];
      if (file && file.type.startsWith("audio/")) {
        this.audioFile = file;
      } else {
        alert("Please select a valid audio file.");
      }
    },
      async initMap() {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition((position) => {
          const userLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };

          const destinationLocation = {
            lat: this.sosLatitude,
            lng: this.sosLongitude,
          };

          this.map = new google.maps.Map(document.getElementById("map"), {
            zoom: 15,
            center: userLocation,
          });

          this.directionsService = new google.maps.DirectionsService();
          this.directionsRenderer = new google.maps.DirectionsRenderer();
          this.directionsRenderer.setMap(this.map);

          this.calculateRoute(userLocation, destinationLocation);
        });
      }
    },
    calculateRoute(userLocation, destinationLocation) {
    if (!destinationLocation.lat || !destinationLocation.lng) {
        console.error("Destination coordinates are invalid:", destinationLocation);
        return;
    }

    const request = {
        origin: userLocation,
        destination: destinationLocation,
        travelMode: google.maps.TravelMode.WALKING,
    };

    this.directionsService.route(request, (result, status) => {
        if (status === google.maps.DirectionsStatus.OK) {
            this.directionsRenderer.setDirections(result);
        } else {
            console.error("Directions request failed due to " + status);
        }
    });
},
        async getSOSDetails(sosId) {
        try {
            const token = this.$store.getters.getToken; 
            const response = await axios.get(`${this.ApiUrl}/api/v1/SOS/GetSOSDetailsByIdAsync/${sosId}`, {
              headers: {
                Authorization: `Bearer ${token}`, 
              },
            });

            const sosDetails = response.data;
            
            this.address = await this.getAddressFromCoordinates(sosDetails.latitude, sosDetails.longitude);

            this.sosLatitude = sosDetails.latitude;
            this.sosLongitude = sosDetails.longitude;
            
            this.sosImageSource = sosDetails.imageSource; 
        } catch (error) {
            console.error('Error fetching SOS details:', error);
        }
    },
    async getAddressFromCoordinates(latitude, longitude) {
        try {
            const response = await axios.get(`https://nominatim.openstreetmap.org/reverse`, {
                params: {
                    lat: latitude,
                    lon: longitude,
                    format: 'json'
                }
            });
            const address = response.data.display_name; 
            return address;
        } catch (error) {
            console.error('Erreur lors de la conversion des coordonnées en adresse:', error);
            return `${latitude}, ${longitude}`; 
        }
    },
    async displayMessages(sosId) {
    this.isLoading = true;
    try {
        const token = this.$store.getters.getToken; 
        const response = await axios.get(`${this.ApiUrl}/api/v1/SOS/GetMessagesContentBySOSId/${sosId}`, {
            headers: {
                Authorization: `Bearer ${token}`, 
            },
        });

        const messagesWithAttachments = await Promise.all(response.data.map(async message => {
            const profileImageSource = await this.loadProfileImage(message.userId);
            const userName = await this.getUserName(message.userId); 

            let attachmentImageSource = null;
            if (message.attachmentId) {
                attachmentImageSource = await this.loadImageById(message.attachmentId);
            }

            const audioFilePath = message.audioFilePath 
                ? new URL(message.audioFilePath, this.ApiUrl).href 
                : null;

            let isCurrentUserMessage = false;
            if (message.userId && this.userId && String(message.userId) === String(this.userId)) {
                isCurrentUserMessage = true;
            }

            return {
                ...message,
                profileImageSource,
                attachmentImageSource,
                isCurrentUserMessage,
                userName, 
                audioFilePath,
            };
        }));
        this.messagesList = messagesWithAttachments;
    } catch (error) {
        console.error('Erreur lors du chargement des messages :', error);
    } finally {
        this.isLoading = false; 
    }
},
async sendMessage() {
  try {
    const token = this.$store.getters.getToken;
    const formData = new FormData();

    formData.append("content", this.messageToSend || "");
    formData.append("userId", this.userId);

    let attachmentId = null;
    let messageType = "text"; 
    let audioFilePath = null;

    if (this.selectedImage) {
      attachmentId = await this.uploadImage();
      if (attachmentId) {
        formData.append("attachmentId", attachmentId);
        messageType = "image";
      }
    }

    const messageResponse = await axios.post(`${this.ApiUrl}/api/v1/Messages`, formData, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    const messageData = messageResponse.data;

    if (this.audioBlob) {
      const audioFormData = new FormData();
      const AudioFile = new File([this.audioBlob], "audioMessage.wav", { type: "audio/wav" });
      audioFormData.append("audioFile", AudioFile);

      const audioResponse = await axios.post(`${this.ApiUrl}/api/v1/Messages/UploadAudioMessage/${messageData.id}`, audioFormData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`,
        },
      });

      audioFilePath = audioResponse.data.audioFilePath;
      messageType = attachmentId ? "text-audio" : "audio"; 
    }

    let attachmentImageSource = null;
    if (attachmentId) {
      attachmentImageSource = await this.loadImageById(attachmentId);
    }

    this.messagesList.push({
      id: messageData.id,
      content: this.messageToSend || (attachmentId ? "Attachment message" : ""),
      userId: this.userId,
      profileImageSource: await this.loadProfileImage(this.userId),
      isCurrentUserMessage: true,
      attachmentImageSource: attachmentImageSource,
      audioFilePath: audioFilePath || null,
      userName: await this.getUserName(this.userId)
    });

    await this.hubConnection.invoke(
      "SendMessage",
      String(this.userId),
      this.messageToSend || "", 
      messageType, 
      audioFilePath || null,  
      attachmentId || 0
    );

    await axios.put(`${this.ApiUrl}/api/v1/SOS/AddMessages/${this.sosId}/${messageData.id}`, null, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    this.messageToSend = "";
    this.selectedImage = null;
    this.selectedImageURL = null;
    this.audioBlob = null;
    this.audioUrl = null;
    this.audioFile = null;
    
  } catch (error) {
    console.error("Error sending message:", error);
    alert("An error occurred. Please try again.");
  }
},
async loadImageById(attachmentId) {
    try {
        const token = this.$store.getters.getToken;
        const response = await axios.get(`${this.ApiUrl}/api/v1/Images/GetImageBlobById/${attachmentId}`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        return `data:image/jpeg;base64,${response.data}`;
    } catch (error) {
        console.error('Erreur lors du chargement de l\'image:', error);
        return null;
    }
},
async connectToHub() {
      this.hubConnection = new HubConnectionBuilder()
        .withUrl(`${this.ApiUrl}/chatHub`)
        .withAutomaticReconnect()
        .build();

        this.hubConnection.on('OnMessageReceived', (user, message) => {
        const userName = getUserName(user);
        const profileImage = loadProfileImageSource(user);

        messagesList.value.push({
          id: Date.now(),
          content: this.formatMessage(userName, message, messageType),
          userId: user,
          profileImageSource: profileImage,
          isCurrentUserMessage: false,
          audioFilePath: messageType === 'audio' ? message : null,
          attachmentImageSource: null,
          messageType
        });
      });

      try {
        await this.hubConnection.start();
        console.log('SignalR connecté avec succès !');
      } catch (error) {
        console.error('Erreur lors de la connexion à SignalR:', error);
      }
    },
    formatMessage(userName, message, messageType) {
      switch (messageType) {
        case 'text':
          return `${userName}: ${message}`;
        case 'audio':
          return `${userName} a envoyé un fichier audio.`;
        case 'image':
          return `${userName} a envoyé une image.`;
        default:
          return `${userName} a envoyé un message.`;
      }
    },
async deleteMessage(messageId) {
    try {
      const token = this.$store.getters.getToken; 
        await axios.delete(`${this.ApiUrl}/api/v1/Messages/${messageId}`, {
      headers: {
        Authorization: `Bearer ${token}`, 
      },
    });

        this.messagesList = this.messagesList.filter(msg => msg.id !== messageId);
    } catch (error) {
        console.error('Error deleting message:', error);
    }
},
async loadProfileImageAsync(userId)
{
    this.sosImageSource = await this.loadProfileImage(userId);
},
async loadProfileImage(userId) {
  try {
    const token = this.$store.getters.getToken; 
    const response = await axios.get(`${this.ApiUrl}/api/v1/Images/GetImageIdByUserId/${userId}`, {
      headers: {
        Authorization: `Bearer ${token}`, 
      },
    });

    const imageId = response.data;
    const response2 = await axios.get(`${this.ApiUrl}/api/v1/Images/GetImageBlobById/${imageId}`, {
      headers: {
        Authorization: `Bearer ${token}`, 
      },
    });

    const imageData = response2.data;
    return `data:image/jpeg;base64,${imageData}`;
  } catch (error) {
    console.error('Erreur lors du chargement de l\'image de profil :', error);
    return null;
  }
},
async getUserName(userId) {
      try {
        const token = this.$store.getters.getToken; 
        const userResponse = await fetch(`${this.ApiUrl}/api/v1/Users/GetUser/${userId}`, {
      headers: {
        Authorization: `Bearer ${token}`, 
      },
    });

        const userData = await userResponse.json();
        return userData.name;
      } catch (error) {
        console.error(`Error in getUserName: ${error}`);
        return "Unknown User";
      }
    },
    async reportUser(userId) {
      try {
        if (this.selectedReason) {
          const token = this.$store.getters.getToken;
          const requestUri = `${this.ApiUrl}/api/v1/Users/ReportUser/${userId}`;
          const response = await fetch(requestUri, {
            method: 'PUT',
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });

          if (response.ok) {
            this.$emit('success', `Successfully reported this user for: ${this.selectedReason}`);
            this.$router.go(); 
          } else {
            this.$emit('error', 'Failed to report this user');
          }
        }
      } catch (error) {
        console.error('Error reporting user:', error);
      }
    },
    async reportItem() {
        try {
          const token = this.$store.getters.getToken; 
            const response = await axios.put(`${this.ApiUrl}/api/v1/SOS/IncrementReporting/${this.sosId}`, {
            headers: {
              Authorization: `Bearer ${token}`, 
            },
          });
            
            if (response.status === 200) {
                alert('Success: User was successfully reported.');
            } else {
                alert('Error: Failed to report user.');
            }
        } catch (error) {
            console.error('Error reporting the user:', error);
            alert('Error: An error occurred while reporting the user.');
        }
    },
    }
};
</script>

<style scoped>
.sos-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  background-color: #ffffff;
  padding: 20px;
  min-height: 100vh;
  box-sizing: border-box;
}

.loader {
  font-size: 20px;
  color: #e93422;
}

.header {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #e93422;
  color: white;
  padding: 10px 20px;
  border-top-left-radius: 0;
  border-top-right-radius: 0;
  border-bottom-left-radius: 30px;
  border-bottom-right-radius: 30px;
}

.header-left {
  display: flex;
  align-items: center;
}

.room-title {
  font-size: 20px;
  margin-left: 10px;
}

.icon {
  cursor: pointer;
}

.info-banner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #e93422;
  padding: 20px;
  margin-top: 10px;
  border-radius: 0 0 50px 50px;
  color: white;
  width: 100%;
}

.avatar {
  width: 80px;
  height: 80px;
  border-radius: 40px;
  background: white;
  object-fit: cover;
}

.info-text {
  flex: 1;
  margin-left: 20px;
}

.location-icon {
  width: 50px;
  height: 50px;
  background: white;
  border-radius: 30px;
}

.messages-container {
  width: 100%;
  max-width: 800px;
  height: 600px;
  overflow-y: auto;
  padding: 10px;
  background: #ffffff;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
  margin-top: 20px;
}

.messages-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.message-item {
  display: flex;
  align-items: flex-start;
  margin-bottom: 10px;
  padding: 10px;
  border-radius: 8px;
  background-color: #f1f1f1;
}

.my-message {
  flex-direction: row-reverse;
}

.message-content-wrapper {
  display: flex;
  align-items: center;
  max-width: 80%;
}

.profile-image {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  margin-right: 10px;
}

.my-message .profile-image {
  margin-left: 10px;
  margin-right: 0;
}

.message-details {
  display: flex;
  flex-direction: column;
}

.message-header {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  color: #555;
}

.message-bubble {
  padding: 8px 12px;
  border-radius: 10px;
  background: #d1e7ff;
  max-width: 100%;
}

.my-message .message-bubble {
  background: #c1ffc1;
  text-align: right;
}

.message-text {
  font-size: 16px;
  color: #333;
}

.attachment-image {
  width: 150px;
  border-radius: 6px;
  margin-top: 5px;
}

.message-input {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 10px;
  width: 100%;
}

.message-input input {
  flex: 1;
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 6px;
}

.message-input button {
  background: #007bff;
  color: white;
  border: none;
  padding: 8px 12px;
  border-radius: 6px;
  cursor: pointer;
}

.file-uploads {
  display: flex;
  gap: 15px;
  margin-top: 15px;
}

.upload-icon {
  width: 40px;
  cursor: pointer;
}

.record-button {
  background-color: white;
  color: red;
  padding: 10px 20px;
  border-radius: 20px;
  cursor: pointer;
  margin-top: 15px;
}

.recording-progress {
  width: 80%;
  height: 5px;
  background-color: #e93422;
  animation: recordingAnimation 1s infinite alternate;
}

@keyframes recordingAnimation {
  from { width: 10%; }
  to { width: 100%; }
}

.message-send-bar {
  display: flex;
  padding: 10px;
  background-color: #ffffff;
  margin-bottom: 10px;
  align-items: center;
  border-top: 1px solid #ddd;
}

.message-input-wrapper {
  flex: 1;
  background-color: #f2f2f2;
  border-radius: 20px;
  padding: 5px 10px;
}

.message-input {
  width: 100%;
  border: none;
  background: transparent;
  font-size: 14px;
  color: black;
  outline: none;
}

.action-icons {
  display: flex;
  gap: 10px;
  margin-left: 10px;
}

.send-icons {
  margin-top: 15px;
  height: 40px;
}

.icon {
  width: 30px;
  height: 30px;
  cursor: pointer;
}
</style>
