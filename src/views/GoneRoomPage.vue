<template>
  <div class="gone-container">
    <div v-if="isLoading" class="loader">Loading...</div>

    <img src="/src/images/find.png" class="action-icon find-icon" @click="reportItem" />

    <img src="/src/images/flag.png" class="action-icon report-icon" @click="findMessage" />

    <img :src="goneImageSource" alt="Gone Image" class="gone-image" />

    <div class="gone-header">
      <h2 class="gone-name">{{ name }}</h2>
      <p class="gone-info">{{ informations }}</p>
   </div>

    <div class="messages-container">
      <ul class="messages-list">
        <li v-for="message in messagesList" :key="message.id" 
            :class="['message-item', { 'my-message': message.isCurrentUserMessage }]">
          
          <div class="message-content-wrapper">
            <img v-if="!message.isCurrentUserMessage" 
                 :src="message.profileImageSource" alt="Profile" class="profile-image" />
            
            <div class="message-details">
              <div class="message-header">
                <span class="username">{{ message.userName }}</span>
                <div class="message-actions">
                  <img src="/src/images/flag.png" class="action-icon" v-if="!message.isCurrentUserMessage" @click="reportUser(message.userId)" />
                  <img src="/src/images/delete.png" class="action-icon" v-if="message.isCurrentUserMessage" @click="deleteMessage(message.id)" />
                </div>
              </div>
              
              <div class="message-bubble">
                <span class="message-text">{{ message.content }}</span>
                
                <img v-if="message.attachmentImageSource" :src="message.attachmentImageSource" 
                     alt="Attachment" class="attachment-image" />

                <button v-if="message.audioFilePath" 
                        @click="playAudio(message.audioFilePath, message.id)" 
                        class="play-audio-button">
                  ▶ Play Audio
                </button>
              </div>
            </div>
          </div>

          <audio ref="audioPlayer" :data-id="message.id"
                 :src="currentAudioSource === message.audioFilePath ? message.audioFilePath : ''"
                 controls v-if="isAudioVisible && currentAudioSource === message.audioFilePath"
                 @ended="onAudioEnded" />
        </li>
      </ul>
    </div>

    <div class="message-input">
      <input v-model="messageToSend" placeholder="Write a message..." />
      <button @click="sendMessage">📩 Send</button>
    </div>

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
      goneImageSource: '',
      goneId: null,
      userId: null,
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
      name: '',
      informations:''
    };
  },
  computed: {
      ...mapGetters(['getUser']),
    },
    async created() {
    this.goneId = this.$route.params.goneId;
    this.userId = this.getUser.userId;
    this.name = this.$route.params.name; 
    this.informations = this.$route.params.informations; 

    await this.getGoneDetails(this.goneId);
    await this.displayMessages(this.goneId);
    await this.loadProfileImageAsync(this.$route.params.imageId);
    await this.connectToHub();
},
  methods: {
    async findMessage() {
    this.messageToSend = "I found the person!"; 
    await this.sendMessage();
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

    await axios.put(`${this.ApiUrl}/api/v1/Gone/AddMessages/${this.goneId}/${messageData.id}`, null, {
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
    async getGoneDetails(goneId) {
    try {
      const token = this.$store.getters.getToken; 
        const response = await axios.get(`${this.ApiUrl}/api/v1/Gone/GetGoneDetailsByIdAsync/${goneId}`, {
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
  async displayMessages(goneId) {
    this.isLoading = true;
    try {
        const token = this.$store.getters.getToken; 
        const response = await axios.get(`${this.ApiUrl}/api/v1/Gone/GetMessagesContentByGoneId/${goneId}`, {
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

      this.hubConnection.on('OnMessageReceived', async (user, message, messageType, attachmentId) => {
        const userName = await this.getUserName(user);
        const profileImage = await this.loadProfileImageSource(user);

        const messageData = {
          id: Date.now(),
          content: this.formatMessage(userName, message, messageType),
          userId: user,
          profileImageSource: profileImage,
          isCurrentUserMessage: false,
          audioFilePath: messageType === 'audio' ? message : null,
          attachmentImageSource: null,
          messageType
        };

        if (attachmentId > 0) {
          const imageSource = await this.loadImageById(attachmentId);
          if (imageSource) {
            messageData.attachmentImageSource = imageSource;
          }
        }

        this.messagesList.push(messageData);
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
async loadProfileImageAsync(imageId)
{
    this.goneImageSource = await this.getImageUrl(imageId);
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
async getImageUrl(id) {
  try {   
    const token = this.$store.getters.getToken;
    const response = await axios.get(`${this.ApiUrl}/api/v1/Images/GetImageBlobById/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`, 
      },
    });
    const imageData = response.data;
    return `data:image/jpeg;base64,${imageData}`;
  } catch (error) {
    console.error('Error fetching image:', error);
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
      const response = await axios.put(`${this.ApiUrl}/api/v1/Gone/IncrementReporting/${this.goneId}`, {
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
.gone-container {
  display: flex;
  flex-direction: column;
  max-width: 800px;
  margin: auto;
  background: #00A8FF;
  border-radius: 10px;
  padding: 10px;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
}

.loader {
  text-align: center;
  font-size: 16px;
  color: #666;
}

.gone-image {
  width: 200px;
  border-radius: 8px;
  margin-bottom: 10px;
}

.messages-container {
  height: 400px; 
  overflow-y: auto;
  padding: 10px;
  background: white;
  border-radius: 8px;
  box-shadow: inset 0 0 5px rgba(0, 0, 0, 0.1);
}

.messages-list {
  list-style: none;
  padding: 0;
}

.message-item {
  display: flex;
  align-items: flex-start;
  margin-bottom: 10px;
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
  margin-right: 0;
  margin-left: 10px;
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
  word-wrap: break-word;
  background: #d1e7ff;
  max-width: 100%;
}

.my-message .message-bubble {
  background: #c1ffc1;
  text-align: right;
}

.message-text {
  font-size: 16px;
}

.attachment-image {
  width: 150px;
  border-radius: 6px;
  margin-top: 5px;
}

.play-audio-button {
  background: transparent;
  border: none;
  color: #007bff;
  cursor: pointer;
  font-size: 14px;
  margin-top: 5px;
}

.action-icon {
  width: 20px;
  cursor: pointer;
}

.report-icon {
  position: absolute;
  top: 10px;
  right: 10px;
}

.message-input {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 10px;
}

.message-input input {
  flex: 1;
  padding: 8px;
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
  gap: 10px;
  margin-top: 10px;
}

.upload-container {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  background: #ddd;
  border-radius: 50%;
  cursor: pointer;
}

.upload-icon {
  width: 20px;
}

.record-button {
  background-color: #ff5722;
  color: white;
  border: none;
  border-radius: 5px;
  padding: 10px;
  cursor: pointer;
}
</style>
