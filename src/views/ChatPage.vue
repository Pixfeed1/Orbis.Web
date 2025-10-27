<template>
  <div class="chat-page">
    <header class="chat-header">
      <div class="profile-frame">
        <img :src="otherUserProfileImage" alt="User Image" class="profile-img" />
      </div>
      <div class="user-info">
        <h2 class="username">{{ otherUserName }}</h2>
        <p class="start-date">{{ StartDate }}</p>
      </div>
      <button class="call-button" @click="startVoiceCall">
        <img src="/src/images/phone.png" alt="Call" />
      </button>
      <img src="/src/images/flag.png" alt="Report" class="flag-icon" @click="reportUser" />
    </header>

    <div class="chat-top-bar">
      <button class="back-button" @click="onBackTapped">
        <img src="/src/images/previous.png" alt="Back" />
      </button>
      <h1 class="chat-title">Chat</h1>
    </div>

    <main class="messages-container">
      <div v-if="isLoading" class="loading-indicator">Loading...</div>

      <iframe
        v-if="videoUrl"
        :src="videoUrl"
        frameborder="0"
        class="video-frame"
        allow="microphone; fullscreen"
      ></iframe>

      <ul v-else class="messages-list">
        <li
          v-for="msg in messagesList"
          :key="msg.id"
          :class="['message-item', { 'current-user': msg.isCurrentUserMessage, 'other-user': !msg.isCurrentUserMessage }]"
        >

          <template v-if="!msg.isCurrentUserMessage">
            <img :src="msg.profileImageSource" alt="Profile" class="profile-thumb" />
            <div class="message-bubble other-bubble">
              <p>{{ msg.content }}</p>
              <img
                src="/src/images/flag.png"
                class="icon-flag"
                @click="reportUser(msg.userId)"
                alt="Report"
              />
              <img v-if="msg.imageSource" :src="msg.imageSource" class="message-image" />
              <button
                v-if="msg.audioFilePath"
                class="audio-play-btn"
                @click="playAudio(msg.audioFilePath, msg.id)"
              >
                ▶ Play audio
              </button>
            </div>
          </template>

          <template v-else>
            <div class="message-bubble current-bubble">
              <p>{{ msg.content }}</p>
              <img
                src="/src/images/delete.png"
                class="icon-delete"
                @click="deleteMessage(msg.id)"
                alt="Delete"
              />
              <img v-if="msg.imageSource" :src="msg.imageSource" class="message-image" />
              <button
                v-if="msg.audioFilePath"
                class="audio-play-btn"
                @click="playAudio(msg.audioFilePath, msg.id)"
              >
                ▶ Play audio
              </button>
            </div>
            <img :src="msg.profileImageSource" alt="Profile" class="profile-thumb" />
          </template>
        </li>
      </ul>
    </main>

    <audio
      ref="audioPlayer"
      :src="currentAudioSource"
      controls
      v-if="currentAudioSource"
      @ended="onAudioEnded"
      class="audio-player"
    ></audio>

    <footer class="input-footer">
      <input
        v-model="messageToSend"
        type="text"
        placeholder="Write a message..."
        class="message-input"
        @keyup.enter="sendMessage"
      />

      <button class="icon-button" @click="sendMessage" aria-label="Send message">
        <img src="/src/images/sendmessage.png" alt="Send" />
      </button>

      <label class="icon-button" for="image-upload" aria-label="Upload Image">
        <img src="/src/images/camera.png" alt="Camera" />
      </label>
      <input
        id="image-upload"
        type="file"
        accept="image/*"
        @change="chooseImage"
        hidden
      />

      <button class="icon-button mic-button" @click="toggleRecording" aria-label="Toggle recording">
        <img src="/src/images/mic.png" alt="Mic" />
      </button>
    </footer>

    <button class="leave-button" @click="endTalk">Leave</button>
    <button class="leave-button" @click="endVoiceCall">Terminer l'appel</button>
  </div>
</template>
  
<script>
import { mapGetters } from 'vuex';
import { defineComponent } from 'vue';
import axios from 'axios';
import { HubConnectionBuilder } from '@microsoft/signalr';
import { Vue3Lottie } from 'vue3-lottie';
import animationData from "@/assets/animations/loading.json";
import noDataAnimation from "@/assets/animations/Empty.json";
import AgoraService from "/AgoraService";

export default defineComponent({
  components: {
    Vue3Lottie,
  },
  data() {
    return {
      ApiUrl: import.meta.env.VITE_APP_API_URL,
      id: null,
      animationData,
      noDataAnimation,
      isLoading: true,
      messagesList: [],
      messageToSend: '',
      conversationHistory: [],
      videoUrl: null,
      clean: [],
      showReportForm: false,
      selectedReason: null,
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
      userId: null,
      otherUserId: null,
      otherUserName: '',
      otherUserProfileImage: '',
      StartDate: null,
      predefinedReasons: ["I just don't like it", "It's Spam", "Nudity or sexual activity", "False Information", "Scam or Fraud", "Bullying or harassment", "Something else"],
    };
  },
  computed: {
    ...mapGetters(['getUser']),
  },
  mounted() {
    this.id = this.$route.params.id; 
    this.userId = this.getUser.userId;

    this.initUserInfos();
    this.fetchMessages(this.id);
    this.connectToHub();
  },
  methods: {
  async initUserInfos() {
  try {
    const token = this.$store.getters.getToken;
    const userId = this.getUser.userId;
    this.userId = userId;

    const response = await axios.get(`${this.ApiUrl}/api/v1/Talk/${this.id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const talk = response.data;
    let otherUserId = talk.userId !== userId ? talk.userId : talk.joinedUserId;

    if (!otherUserId) {
      console.warn("Unable to determine the other user.");
      return;
    }

    this.otherUserId = otherUserId;

    this.otherUserName = await this.getUsername(otherUserId);
    this.otherUserProfileImage = await this.loadProfileImage(otherUserId);

    this.StartDate = new Date().toISOString();

    console.log("Loaded other user's info.");
  } catch (error) {
    console.error("Error in initUserInfos:", error);
  }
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
    async getUsername(userId) {
  try {
    if (userId) {
      const token = this.$store.getters.getToken;
      const response = await axios.get(`${this.ApiUrl}/api/v1/Users/GetUserName/${userId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    
      if (response.status == 200) {
        return response.data;
      }
    }
    return 'Utilisateur inconnu';
  } catch (error) {
    console.error('Erreur lors de la récupération du nom d\'utilisateur :', error);
    return 'Utilisateur inconnu';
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
    async fetchMessages(id) {
      this.isLoading = true;
    try {
        const token = this.$store.getters.getToken; 
        const response = await axios.get(`${this.ApiUrl}/api/v1/Talk/GetMessagesContentByTalkId/${id}`, {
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

    await axios.put(`${this.ApiUrl}/api/v1/Talk/AddMessages/${this.id}/${messageData.id}`, null, {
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
    async getUserName(userId) {
      try {
        const token = this.$store.getters.getToken;
        const response = await axios.get(`${this.ApiUrl}/api/v1/Users/GetUser/${userId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        return response.status === 200 ? response.data.name : 'Unknown';
      } catch (error) {
        console.error('Error fetching user name:', error);
        return 'Unknown';
      }
    },
    async loadProfileImageSource(userId) {
      try {
        const token = this.$store.getters.getToken;
        const response = await axios.get(`${this.ApiUrl}/api/v1/Images/GetImageIdByUserId/${userId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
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
 async startVoiceCall() {
  try {
    const channelName = `call-${this.userId}-${this.otherUserId}`;
    const appId = "31a141d96fed4e9baba6a9d1b92da4c5";
    const userId = Number(this.userId);

    const token = await AgoraService.getToken(channelName, userId);
    await AgoraService.joinChannel(appId, channelName, token, userId);

    AgoraService.onUserJoined((user) => {
      console.log("User joined:", user.uid);
    });

    AgoraService.onUserLeft((user) => {
      console.log("User left:", user.uid);
    });

    alert("Agora call launched!");
  } catch (error) {
  console.error("Agora error:", error);
  alert("Unable to launch the call.");
  }
},
    async endTalk() {
      try {
        const userId = this.getUser.userId;
        const token = this.$store.getters.getToken;
        
        const response = await axios.get(`${this.ApiUrl}/api/v1/Users/GetSubscriptionStatus/${userId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.status === 200 && response.data) {
          await this.fetchConversationSummary();
        } else {
          alert("You are not subscribed. Unable to fetch the summary.");
        }

        this.$router.go(-1);
      } catch (error) {
        console.error('Error during end talk:', error);
        alert("Error checking subscription status.");
      }
    },
    endVoiceCall() {
    AgoraService.leaveChannel();
    this.videoUrl = null;
    },
    async fetchConversationSummary() {
      try {
        const token = this.$store.getters.getToken;
        const summaryResponse = await axios.get(`${this.ApiUrl}/api/v1/Talk/GetConversationSummary/${this.id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (summaryResponse.status === 200) {
          this.conversationHistory.push(summaryResponse.data.summary);
        }
      } catch (error) {
        console.error('Error fetching conversation summary:', error);
      }
    },
    async connectToHub() {
      this.hubConnection = new HubConnectionBuilder()
        .withUrl(`${this.ApiUrl}/chatHub`)
        .withAutomaticReconnect()
        .build();

      this.hubConnection.on('OnMessageReceived', (user, message) => {
        const userName = this.getUserName(user);
        const profileImage = this.loadProfileImageSource(user);

        this.messagesList.push({
          id: Date.now(),
          content: `${userName}: ${message}`,
          userId: user,
          profileImageSource: profileImage,
          isCurrentUserMessage: false,
        });
      });

      try {
        await this.hubConnection.start();
        console.log('SignalR connected successfully!');
      } catch (error) {
        console.error('Error connecting to SignalR:', error);
      }
    },
    async disconnectFromHub() {
      if (this.hubConnection) {
        try {
          await this.hubConnection.stop();
          console.log('SignalR disconnected.');
        } catch (error) {
          console.error('Error disconnecting from SignalR:', error);
        }
      }
    },
    async toggleReportForm() {
      this.showReportForm = !this.showReportForm;
    },
    async getInterlocutorId(talkId) {
        const token = this.$store.getters.getToken;
        try {
            const response = await axios.get(`${this.ApiUrl}/api/v1/Talk/GetTalk/${talkId}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (response.status === 200 && response.data) {
                const talk = response.data;
                return talk.userId === this.getUser.userId ? talk.joined : talk.userId;
            }
        } catch (error) {
            console.error('Error fetching interlocutor ID:', error);
        }
        return null;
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
    async ReportUser() {
      try {
        if (this.selectedReason) {
          const userId = this.getUser.userId;
          const otherUserId = await this.getInterlocutorId(this.id, userId);
          const token = this.$store.getters.getToken;
          const requestUri = `${this.ApiUrl}/api/v1/Users/ReportUser/${otherUserId}`;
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
  },
});
</script>
  
<style scoped>
.chat-page {
  max-width: 600px;
  margin: 0 auto;
  font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
  background-color: var(--background, white);
  display: flex;
  flex-direction: column;
  height: 100vh;
  padding: 10px;
  box-sizing: border-box;
}

/* Header */
.chat-header {
  display: flex;
  align-items: center;
  background-color: #ff6a00;
  padding: 20px;
  border-radius: 0 0 50px 50px;
  position: relative;
  gap: 15px;
}

.profile-frame {
  background: white;
  border-radius: 50%;
  height: 80px;
  width: 80px;
  overflow: hidden;
  display: flex;
  justify-content: center;
  align-items: center;
}

.profile-img {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 50%;
}

.user-info {
  flex-grow: 1;
  color: white;
}

.username {
  margin: 0;
  font-weight: bold;
  font-size: 20px;
}

.start-date {
  font-size: 14px;
  margin: 2px 0 0;
}

.call-button {
  background: white;
  border-radius: 30px;
  width: 60px;
  height: 60px;
  border: none;
  padding: 0;
  cursor: pointer;
  display: flex;
  justify-content: center;
  align-items: center;
}

.call-button img {
  width: 50px;
  height: 50px;
}

.flag-icon {
  position: absolute;
  top: 15px;
  right: 15px;
  width: 30px;
  height: 20px;
  cursor: pointer;
}

/* Top bar */
.chat-top-bar {
  display: flex;
  align-items: center;
  padding: 20px 10px 10px;
}

.back-button {
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  margin-right: 10px;
}

.back-button img {
  width: 24px;
  height: 24px;
}

.chat-title {
  font-size: 20px;
  color: #ff6a00;
  font-weight: bold;
  margin: 0;
}

/* Messages */
.messages-container {
  flex-grow: 1;
  overflow-y: auto;
  padding: 10px 5px;
  background-color: #fff;
  border-radius: 20px;
  border: 1px solid #ff6a00;
  margin-bottom: 10px;
}

.loading-indicator {
  text-align: center;
  font-size: 16px;
  color: #ff6a00;
}

.video-frame {
  width: 100%;
  height: 300px;
  border-radius: 20px;
  margin-bottom: 10px;
}

.messages-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.message-item {
  display: flex;
  margin-bottom: 15px;
  align-items: flex-end;
}

.message-item.current-user {
  flex-direction: row-reverse;
}

.profile-thumb {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
  margin: 0 10px;
}

.message-bubble {
  max-width: 70%;
  padding: 10px 15px;
  border-radius: 30px;
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
}

.other-bubble {
  background-color: white;
  border: 2px solid #ff6a00;
  color: #000;
  justify-content: flex-start;
}

.current-bubble {
  background-color: #ff6a00;
  color: white;
  justify-content: flex-end;
}

/* Icons in message bubbles */
.icon-flag,
.icon-delete {
  width: 20px;
  height: 20px;
  cursor: pointer;
  flex-shrink: 0;
}

.icon-flag:hover,
.icon-delete:hover {
  opacity: 0.7;
}

.message-image {
  max-width: 100px;
  max-height: 100px;
  border-radius: 15px;
}

.audio-play-btn {
  background: #ff6a00;
  border: none;
  border-radius: 20px;
  color: white;
  padding: 5px 10px;
  cursor: pointer;
  font-weight: bold;
}

/* Audio player */
.audio-player {
  width: 100%;
  margin-bottom: 10px;
}

/* Footer input area */
.input-footer {
  display: flex;
  align-items: center;
  gap: 10px;
}

.message-input {
  flex-grow: 1;
  padding: 10px 15px;
  border-radius: 30px;
  border: 2px solid #ff6a00;
  font-size: 16px;
}

.icon-button {
  background: none;
  border: none;
  cursor: pointer;
  padding: 5px;
}

.icon-button img {
  width: 30px;
  height: 30px;
}

.mic-button img {
  filter: invert(34%) sepia(89%) saturate(4444%) hue-rotate(3deg) brightness(91%) contrast(99%);
}

/* Leave button */
.leave-button {
  margin-top: 10px;
  width: 100%;
  background-color: #ff6a00;
  color: white;
  border: none;
  border-radius: 30px;
  font-weight: bold;
  padding: 10px;
  cursor: pointer;
  font-size: 18px;
}
</style>