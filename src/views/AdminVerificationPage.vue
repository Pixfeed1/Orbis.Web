<template>
  <div class="verification-page">
    <div v-if="loading" class="loading-container">
      <Vue3Lottie :animationData="animationData" :width="150" :height="150" />
    </div>
    
    <div v-else>
      <div v-if="users.length > 0" class="users-list">
        <div v-for="user in users" :key="user.id" class="user-card">
          <h3 class="user-name">{{ user.name }}</h3>

          <div class="image-container">
            <div class="image-wrapper">
              <h4>Front ID</h4>
              <img :src="user.imageUrlFront" alt="Front ID" class="id-image" />
            </div>
            <div class="image-wrapper">
              <h4>Back ID</h4>
              <img :src="user.imageUrlBack" alt="Back ID" class="id-image" />
            </div>
          </div>

          <button @click="verifyUser(user.id)" class="verify-btn">✔ Verify User</button>
        </div>
      </div>
      
      <p v-else class="no-users">No users to verify.</p>
    </div>
  </div>
</template>
  
  <script>
  import axios from "axios";
  import { mapGetters } from "vuex";
  import animationData from '@/assets/animations/loading.json';
  import { Vue3Lottie } from 'vue3-lottie'
  import { defineComponent } from "vue";
  
  export default defineComponent({
    components: {
    Vue3Lottie,
  },
  data() {
    return {
      loading: true,
      animationData,
        users: [], 
        apiUrl: import.meta.env.VITE_APP_API_URL,
      };
    },
    computed: {
      ...mapGetters(["getUser"]),
    },
    mounted() {
      this.fetchVerificationImages();
    },
    methods: {
      async fetchVerificationImages() {
        try {
          const token = this.$store.getters.getToken;
          const response = await fetch(
            `${this.apiUrl}/api/v1/Users/GetVerificationImages`,
            {
              headers: { Authorization: `Bearer ${token}` },
            }
          );
  
          if (!response.ok) throw new Error("Failed to fetch images");
  
          const usersData = await response.json();
          
          this.users = await Promise.all(
            usersData.map(async (user) => ({
              ...user,
              imageUrlFront: await this.getImageUrl(user.idFrontImage),
              imageUrlBack: await this.getImageUrl(user.idBackImage),
            }))
          );
        } catch (error) {
    console.error("Error fetching verification images:", error);
  } finally {
    this.loading = false; 
  }
    },
  
      async getImageUrl(id) {
        try {
          const token = this.$store.getters.getToken;
          const response = await axios.get(
            `${this.apiUrl}/api/v1/Images/GetImageBlobById/${id}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );
  
          return `data:image/jpeg;base64,${response.data}`;
        } catch (error) {
          console.error("Error fetching image:", error);
          return null;
        }
      },
  
      async verifyUser(userId) {
        try {
          const token = this.$store.getters.getToken;
          const response = await fetch(
            `${this.apiUrl}/api/v1/Users/VerifyUser/${userId}`,
            {
              method: "POST",
              headers: { Authorization: `Bearer ${token}` },
            }
          );
  
          if (!response.ok) throw new Error("Verification failed");
  
          alert("User verified successfully");
  
          this.users = this.users.filter(user => user.id !== userId);
        } catch (error) {
          console.error("Error verifying user:", error);
        }
      },
    },
  });
  </script>
  
  <style scoped>
.verification-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
  background: #f8f9fa;
  min-height: 100vh;
}

.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 50vh;
}

.users-list {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 20px;
}

.user-card {
  background: white;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0px 4px 8px rgba(0, 0, 0, 0.1);
  text-align: center;
  width: 720px;
  transition: transform 0.2s;
}

.user-card:hover {
  transform: translateY(-5px);
}

.user-name {
  margin-bottom: 15px;
  font-size: 1.2em;
  font-weight: bold;
}

.image-container {
  display: flex;
  justify-content: center;
  gap: 15px;
}

.image-wrapper {
  text-align: center;
}

.id-image {
  width: 250px; 
  height: auto;
  border-radius: 8px;
  border: 2px solid #ddd;
  transition: transform 0.3s ease-in-out;
}

.id-image:hover {
  transform: scale(1.2); 
}

.verify-btn {
  margin-top: 15px;
  background: #28a745;
  color: white;
  padding: 10px 15px;
  border: none;
  border-radius: 6px;
  font-size: 1em;
  cursor: pointer;
  transition: background 0.3s;
}

.verify-btn:hover {
  background: #218838;
}

.no-users {
  font-size: 1.2em;
  color: #777;
}

@media (max-width: 768px) {
  .users-list {
    flex-direction: column;
    align-items: center;
  }
  .image-container {
    flex-direction: column;
  }
}
</style>
