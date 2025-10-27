<template>
  <div class="container">
    <div v-if="isLoading" class="loading-container">
      <ActivityIndicator color="#404040" />
    </div>

    <div class="activity-header">
      <img :src="activitieImageSource" class="activity-image" v-if="activitieImageSource" />
      <div class="activity-info">
        <h2 class="activity-name">{{ activitieName }}</h2>
        <p class="publisher-name">Published by {{ publisherName }}</p>
      </div>
    </div>

    <div class="manage-container">
      <img src="/src/images/manage.png" class="manage-button" @click="manageClicked(this.id)" />
    </div>

    <img src="/src/images/flag.png" class="action-icon" @click="reportItem" />

    <ul class="message-list">
      <li 
        v-for="message in messagesList" 
        :key="message.id" 
        :class="['message-item', { 'current-user-message': message.isCurrentUserMessage }]"
      >
        <img :src="message.profileImageSource" alt="User Profile" class="profile-image" />
        <div class="message-info">
          <span class="username">{{ message.userName }}</span>
          <span class="content">{{ message.content }}</span>

          <button v-if="message.audioFilePath" @click="playAudio(message.audioFilePath, message.id)" class="play-audio-button">
            ▶ Play Audio
          </button>

          <audio
            ref="audioPlayer"
            :data-id="message.id"
            :src="currentAudioSource === message.audioFilePath ? message.audioFilePath : ''"
            controls
            v-if="isAudioVisible && currentAudioSource === message.audioFilePath"
            @ended="onAudioEnded"
          />
        </div>

        <div class="message-actions">
          <img src="/src/images/flag.png" class="action-icon" v-if="!message.isCurrentUserMessage" @click="reportUser(message.userId)" />
          <img src="/src/images/delete.png" class="action-icon" v-if="message.isCurrentUserMessage" @click="deleteMessage(message.id)" />
        </div>
      </li>
    </ul>

    <div class="message-input">
      <input v-model="messageToSend" placeholder="Write a message..." />
      <button @click="sendMessage">📩 Send</button>
    </div>

    <div class="file-uploads">
      <label for="image" class="upload-container">
        <img v-if="selectedImage" :src="selectedImageURL" alt="Selected Image" class="upload-icon" />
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
</template>

<script>
import { mapGetters } from 'vuex';
import { HubConnectionBuilder } from '@microsoft/signalr';
import axios from 'axios';

export default {
  data() {
    return {
      ApiUrl: import.meta.env.VITE_APP_API_URL,
      messagesList: [],
      usersList: [],
      isLoading: false,
      id: "",
      messageToSend: "",
      hubConnection: null,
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
      isCurrentUserOwner: false,
      activitieImageSource: null,
      activitieName: '',
      publisherName: '',
    };
  },
  mounted() {
    this.connectToHub();
    this.id = this.$route.params.id;
    this.activityId = this.$route.params.id;
    this.userId = this.getUser.userId;
    this.displayMessages(this.id);
    this.checkIfCurrentUserOwner();
    this.loadActivityHeader(this.activityId);
  },
  computed: {
    ...mapGetters(['getUser']),
  },
  methods: {
     async loadActivityHeader(activityId) {
      try {
        const token = this.$store.getters.getToken;
        const response = await axios.get(`${this.ApiUrl}/api/v1/Activities/${activityId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.status === 200) {
          const activity = response.data;
          this.activitieName = activity.name;

          const imageResponse = await axios.get(`${this.ApiUrl}/api/v1/Images/GetImageBlobById/${activity.imagesId}`);
          this.activitieImageSource = `data:image/jpeg;base64,${imageResponse.data}`;

          this.publisherName = await this.getUserName(activity.userId);
        }
      } catch (error) {
        console.error('Error loading activity header:', error);
      }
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
    async loadProfileImageSource(userId) {
      try {
        const token = this.$store.getters.getToken; 
        const response = await axios.get(`${this.ApiUrl}/api/v1/Images/GetImageIdByUserId/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.status === 200) {
          const imageId = response.data;
          const imageResponse = await axios.get(`${this.ApiUrl}/api/v1/Images/GetImageBlobById/${imageId}`);
          return `data:image/jpeg;base64,${imageResponse.data}`;
        }
      } catch (error) {
        console.error('Error loading profile image:', error);
        return null;
      }
    },
     async loadProfileImage(userId) {
      try {
        const token = this.$store.getters.getToken; 
        const response = await axios.get(`${this.ApiUrl}/api/v1/Images/GetImageIdByUserId/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.status === 200) {
          const imageId = response.data;
          const imageResponse = await axios.get(`${this.ApiUrl}/api/v1/Images/GetImageBlobById/${imageId}`);
          return `data:image/jpeg;base64,${imageResponse.data}`;
        }
      } catch (error) {
        console.error('Error loading profile image:', error);
        return null;
      }
    },
    async connectToHub() {
       try {
      this.hubConnection = new HubConnectionBuilder()
        .withUrl(`${this.ApiUrl}/chatHub`)
        .withAutomaticReconnect()
        .build();

      this.hubConnection.on('OnMessageReceived', (user, message) => {
        const userName = getUserName(user);
        const profileImage = loadProfileImageSource(user);

        messagesList.value.push({
          id: Date.now(),
          content: `${userName}: ${message}`,
          userId: user,
          profileImageSource: profileImage,
          isCurrentUserMessage: false,
        });
      });

      try {
        await this.hubConnection.start();
        console.log('SignalR connecté avec succès !');
      } catch (error) {
        console.error('Erreur lors de la connexion à SignalR:', error);
      }} catch (error) {
        console.error('Erreur lors de la connexion à SignalR:', error);
      }
    },
    async checkIfCurrentUserOwner() {
    try {
      const token = this.$store.getters.getToken; 
      const activityId = this.$route.params.id;
      const userId = this.getUser.id; 
      
      const response = await axios.get(`${this.ApiUrl}/api/v1/Activities/GetActivityDetailsByIdAsync/${activityId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.status === 200) {
        this.isCurrentUserOwner = response.data.userId === userId;
      }
    } catch (error) {
      console.error('Erreur lors de la vérification du propriétaire de l’activité:', error);
    }
  },
    async getUserName(userId) {
      try {
        const token = this.$store.getters.getToken; 
        const userResponse = await fetch(`${this.ApiUrl}/api/v1/Users/GetUser/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const userData = await userResponse.json();
        return userData.name;
      } catch (error) {
        console.error(`Error in getUserName: ${error}`);
        return "Unknown User";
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

    await axios.put(`${this.ApiUrl}/api/v1/Activities/AddMessages/${this.activityId}/${messageData.id}`, null, {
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
    async getGoneDetails(activityId) {
    try {
      const token = this.$store.getters.getToken; 
        const response = await axios.get(`${this.ApiUrl}/api/v1/Activities/GetMessagesContentByActivityId/${activityId}`, {
      headers: {
        Authorization: `Bearer ${token}`, 
      },
    });

        const goneDetails = response.data;
        this.goneImageSource = goneDetails.imageSource;
         
    } catch (error) {
        console.error('Error fetching gone details:', error);
    }
  },
  async displayMessages(activityId) {
    this.isLoading = true;
    try {
        const token = this.$store.getters.getToken; 
        const response = await axios.get(`${this.ApiUrl}/api/v1/Activities/GetMessagesContentByActivityId/${activityId}`, {
            headers: {
                Authorization: `Bearer ${token}`, 
            },
        });

        const messagesWithAttachments = await Promise.all(response.data.map(async message => {
            const profileImageSource = await this.loadProfileImageSource(message.userId);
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
            const response = await axios.put(`${this.ApiUrl}/api/v1/Activities/IncrementReporting/${this.activity.id}`, {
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
    async manageClicked(id) {
      this.$router.push({ name: 'manage', params: { id } });
    },
  },
};

</script>


<style scoped>

.container {
  padding: 20px;
  max-width: 100%;
  margin: 0 auto;
  background: #f9f9f9;
  border-radius: 10px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
}

.loading-container {
  text-align: center;
  margin-bottom: 20px;
}

.message-list {
  list-style-type: none;
  padding: 0;
}

.message-item {
  display: flex;
  align-items: flex-start; 
  margin: 10px 0;
}

.current-user-message {
  justify-content: flex-end; 
}

.message-info {
  background-color: #f1f1f1; 
  border-radius: 8px;
  padding: 10px;
  max-width: 70%; 
}

.current-user-message .message-info {
  background-color: #cfe9ff; 
}

.message-item:hover {
  transform: scale(1.02);
}

.profile-image {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  margin-right: 15px;
  border: 2px solid #3498db;
}

.message-info {
  display: flex;
  flex-direction: column;
  max-width: 80%;
}

.profile-image {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  margin-right: 15px;
}

.attachment-image {
  width: 150px;
  height: 150px;
}

.play-audio-button {
  background-color: #3498db;
  color: white;
  border: none;
  border-radius: 5px;
  padding: 5px 10px;
  cursor: pointer;
  margin-top: 10px;
  transition: background-color 0.2s ease;
}

.play-audio-button:hover {
  background-color: #007bb5;
}

.message-input {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  max-width: 600px;
  padding: 15px;
  background: white;
  border-radius: 10px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  margin: 0 auto; 
  margin-top: 15px;
}

.message-input input {
  flex: 1;
  padding: 12px;
  border: 2px solid #ccc;
  border-radius: 20px;
  font-size: 16px;
  margin-right: 10px;
}

.message-input button {
  padding: 12px 20px;
  background-color: #009ffd;
  color: white;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.message-input button:hover {
  background-color: #007bb5;
}

.file-uploads {
  display: flex;
  justify-content: center; 
  align-items: center; 
  gap: 15px;
  width: 100%; 
}

.upload-icon {
  width: 40px;
  cursor: pointer;
}

.record-button {
  background-color: red;
  color: white;
  padding: 10px 20px;
  border-radius: 20px;
  cursor: pointer;
  margin-top: 15px;
  margin-right: 15px;
  display: block;
  margin-left: auto;
  margin-right: auto; 
}

.recording-progress {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background-color: red;
  animation: pulse 1.5s infinite;
  margin: 0 auto; 
  margin-top: 20px;
}

@keyframes pulse {
  0% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.2);
    opacity: 0.7;
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

.upload-icon {
  width: 100px;
  height: 100px;
  margin-top: 15px;
  transition: transform 0.3s ease-in-out;
}

.upload-icon:hover {
  transform: scale(1.1);
}

.username {
  font-weight: bold;
  font-size: 14px;
  color: #2c3e50;
  margin-bottom: 4px;
}

.content {
  font-size: 15px;
  color: #7f8c8d;
  line-height: 1.5;
}

.manage-button:hover {
  background-color: #e67e22; 
  transform: scale(1.05); 
}

.manage-button:focus {
  outline: none;
}

.input-container {
  display: flex;
  align-items: center;
  margin-top: 20px;
  background: #ffffff;
  padding: 10px;
  border-radius: 8px;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
}

.send-button {
  width: 40px;
  height: 40px;
  cursor: pointer;
  transition: transform 0.2s ease-in-out;
}

.send-button:hover {
  transform: scale(1.1);
}

.action-icon {
  width: 30px;
  height: 30px;
  cursor: pointer;
  transition: transform 0.3s ease;
  margin-left: 10px;
}

.action-icon:hover {
  transform: scale(1.1);
}

audio {
  display: block;
  margin: 10px auto; 
}

.activity-header {
  display: flex;
  align-items: center;
  padding: 1rem;
  border-bottom: 1px solid #ccc;
}

.activity-image {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  margin-right: 1rem;
  object-fit: cover;
}
.activity-info .activity-name {
  font-size: 1.25rem;
  font-weight: bold;
  margin: 0;
}
.activity-info .publisher-name {
  font-size: 0.9rem;
  color: #666;
}

</style>
