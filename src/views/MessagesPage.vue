<template>
  <div class="main-container">
    <div class="header">
      <div class="search-container">
        <input type="text" class="search-bar" placeholder="Search messages..." v-model="searchQuery" />
      </div>
    </div>

    <div v-if="loading" class="loading">
      <Vue3Lottie :animationData="animationData" :width="200" :height="200" />
    </div>

    <ul v-else-if="messages.length === 0" class="no-messages-animation">
      <Vue3Lottie :animationData="noDataAnimation" :width="300" :height="300" />
      <p class="empty-message">It's empty here</p>
    </ul>

    <ul v-if="!loading" class="message-list">
      <li v-for="message in messages" :key="message.id" @click="goToGroupMessage(message.id)">
        <div class="message-item">
          <div v-if="message.images.blob" class="message-image-container">
            <img :src="`data:image/jpeg;base64,${message.images.blob}`" alt="message Image" class="message-image" />
          </div>
          <div class="message-details">
            <div class="message-name">{{ message.name }}</div>
            <div class="message-date">{{ formatDate(message.date) }}</div>
          </div>
        </div>
      </li>
    </ul>
  </div>
</template>
  
  <script>
import { defineComponent } from 'vue';
import { Vue3Lottie } from 'vue3-lottie'
import animationData from "@/assets/animations/loading.json";
import noDataAnimation from "@/assets/animations/Empty.json";
import { mapGetters } from 'vuex';

  export default defineComponent({
    components: {
      Vue3Lottie
    },
    data() {
      return {
        ApiUrl: import.meta.env.VITE_APP_API_URL,
        noDataAnimation,
        animationData,
        messages: [],
        loading: true,
        appIconPath: '/src/images/ic_add.png',
      };
    },
    computed: {
      ...mapGetters(['getUser']),
    },
    mounted() {
      this.fetchmessages();
    },
    methods: {
      async fetchmessages() {
        try {
          const token = this.$store.getters.getToken; 
          const userId = this.getUser.userId;
          const response = await fetch(`${this.ApiUrl}/api/v1/Activities/GetJoinedActivitiesByUserId/${userId}`, {
      headers: {
        Authorization: `Bearer ${token}`, 
      },
    });

          if (!response.ok) {
            throw new Error(`Network response was not ok, status: ${response.status}`);
          }
          const data = await response.json();
          this.messages = data;
        } catch (error) {
          console.error('Error fetching messages:', error);
        } finally {
          this.loading = false;
        }
      },
      goToGroupMessage(id) {
        this.$router.push({ name: 'groupmessage', params: { id } });
      },
      formatDate(date) {
        return date; 
      },
      async getImageUrl(id) {
      try {      
        const token = this.$store.getters.getToken;        
        const response = axios.get(`${this.ApiUrl}/api/v1/Images/GetImageBlobById/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`, 
        },
      });

        this.imageUrl = `data:image/jpeg;base64,${response.data}`;
      } catch (error) {
        console.error('Error fetching image:', error);
      }
    },
    },
  });
  </script>
  
  <style scoped>
  
.main-container {
  font-family: 'Arial', sans-serif;
  padding: 20px;
  background-color: #f8f9fa;
}

.header {
  display: flex;
  justify-content: center; 
  align-items: center; 
  padding: 10px 20px;
  background-color: #ffffff;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.search-container {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
}

.search-bar {
  width: 100%;
  max-width: 300px;
  height: 40px;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 20px;
  font-size: 14px;
  color: #333;
  background-color: #f1f1f1;
  transition: all 0.3s ease;
}

.search-bar:focus {
  border-color: #007bff;
  outline: none;
  background-color: #ffffff;
}

.add-icon {
  width: 30px;
  height: 30px;
  background-image: url('/path/to/icon.png');
  background-size: contain;
  cursor: pointer;
}

.loading {
  text-align: center;
  margin-top: 20px;
}

.no-messages-animation {
  text-align: center;
  margin-top: 50px;
}

.empty-message {
  text-align: center;
  color: #333;
  margin-top: 20px;
  font-size: 20px;
  font-weight: bold;
}

.message-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.message-item {
  display: flex;
  align-items: center;
  padding: 15px;
  border-bottom: 1px solid #ddd;
  background-color: #ffffff;
  border-radius: 8px;
  margin-bottom: 10px;
  transition: all 0.3s ease;
}

.message-item:hover {
  background-color: #f1f1f1;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.message-image-container {
  width: 70px;
  height: 70px;
  border-radius: 8px;
  overflow: hidden;
  margin-right: 15px;
}

.message-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 8px;
}

.message-details {
  flex-grow: 1;
}

.message-name {
  font-size: 16px;
  font-weight: bold;
  color: #333;
}

.message-date {
  font-size: 12px;
  color: #999;
  margin-top: 5px;
}

@media (max-width: 600px) {
  .message-item {
    flex-direction: row; 
    align-items: center; 
  }

  .message-image-container {
    margin-right: 15px; 
    width: 50px; 
    height: 50px;
  }

  .message-details {
    flex-grow: 1;
    text-align: left; 
  }

  .message-name {
    font-size: 14px; 
    font-weight: bold;
    color: #333;
  }

  .message-date {
    font-size: 12px;
    color: #999;
    margin-top: 5px;
  }
}

</style>
