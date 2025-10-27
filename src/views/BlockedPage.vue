<template>
    <div class="main-container"> 
    <div>
      <div class="header">
      </div>
      <div v-if="loading" class="loading">
        <Vue3Lottie :animationData="animationData" :width="200" :height="200" />
      </div>
      <ul v-else-if="blocked.length === 0" class="no-blocked-animation">
        <Vue3Lottie :animationData="noDataAnimation" :width="300" :height="300" />
        <p class="empty-message">It's empty here</p>
      </ul>
      <ul v-if="!loading" class="blocked-list">
        <li v-for="block in blocked" :key="blocked.id" @click="goToGroupblocked(blocked.id)">
          <div class="blocked-item">
            <div class="blocked-details">
              <div class="blocked-name">{{ block }}</div>
            </div>
            <button @click="removeBlockedUser(block)" class="remove-button">Remove</button>
          </div>
        </li>
      </ul>
    </div>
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
      Vue3Lottie,
    },
    data() {
      return {
        ApiUrl: import.meta.env.VITE_APP_API_URL,
        noDataAnimation,
        animationData,
        blocked: [],
        loading: true,
        appIconPath: '/src/images/ic_add.png',
      };
    },
    computed: {
      ...mapGetters(['getUser']),
    },
    mounted() {
      this.fetchblocked();
    },
    methods: {
      async fetchblocked() {
        try {
          const token = this.$store.getters.getToken; 
          const userId = this.getUser.userId;
          const response = await fetch(`${this.ApiUrl}/api/v1/Users/BlockedUsers/${userId}`, {
        headers: {
          Authorization: `Bearer ${token}`, 
        },
      });

          if (!response.ok) {
            throw new Error(`Network response was not ok, status: ${response.status}`);
          }
          const data = await response.json();
          this.blocked = data;
        } catch (error) {
          console.error('Error fetching blocked:', error);
        } finally {
          this.loading = false;
        }
      },
      async removeBlockedUser(name) {
      try {
        const token = this.$store.getters.getToken; 
        const userId = this.getUser.userId;
        const response = await fetch(`${this.ApiUrl}/api/v1/Users/UnblockUser/${userId}/${name}`, {
          method: 'DELETE',
          Authorization: `Bearer ${token}`, 
        });
        if (!response.ok) {
          throw new Error(`Failed to unblock user, status: ${response.status}`);
        }
        this.blocked = this.blocked.filter(user => user !== name);
      } catch (error) {
        console.error('Error removing blocked user:', error);
      }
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
  
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px;
  }
  
  .search-bar {
    width: 300px;
    height: 30px;
    color: white;
  }
  
  .add-icon {
    width: 30px;
    height: 30px;
  }
  
  .loading {
    text-align: center;
    margin-top: 20px;
  }
  
  .blocked-list {
    list-style: none;
    padding: 0;
  }
  
  .blocked-item {
    display: flex;
    align-items: center;
    padding: 10px;
    border-bottom: 1px solid #ddd;
  }
  
  .blocked-image {
    width: 150px;
    height: 100px;
    margin-right: 10px;
  }
  
  .blocked-details {
    flex-grow: 1;
  }
  
  .blocked-name {
    font-size: 16px;
    font-weight: bold;
  }
  
  .blocked-date {
    font-size: 12px;
    color: white;
  }
  
  .empty-message {
  text-align: center;
  color: black;
  margin-top: 10px;
  font-size: 25px; 
}

  </style>
  