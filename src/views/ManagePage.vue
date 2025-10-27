<template>
  <div class="container">
    <div v-if="isLoading" class="loading-container">
      <Vue3Lottie :animationData="animationData" :loop="true" :autoplay="true" />
    </div>

    <div v-else-if="usersList.length === 0" class="no-data-container">
      <Vue3Lottie :animationData="noDataAnimation" :loop="true" :autoplay="true" />
      <p class="no-data-text">No users joined this activity yet.</p>
    </div>

    <ul v-else class="user-list">
      <li v-for="user in usersList" :key="user.userId" class="user-item">
        <img :src="user.profileImageSource" alt="User Profile" class="profile-image" />
        <div class="user-info">
          <span class="user-name">{{ user.userName }}</span>
          <div class="action-buttons">
            <button @click="removeUser(user)" class="remove-button">Remove</button>
            <button @click="markAsJoined(user)" class="joined-button">Mark as Joined</button>
          </div>
        </div>
      </li>
    </ul>
  </div>
</template>
  
<script>
import axios from 'axios';
import { mapGetters } from 'vuex';
import { defineComponent } from 'vue';
import { Vue3Lottie } from 'vue3-lottie';
import animationData from "@/assets/animations/loading.json";
import noDataAnimation from "@/assets/animations/Empty.json";

export default defineComponent({
  components: {
    Vue3Lottie,
  },
  data() {
    return {
      ApiUrl: import.meta.env.VITE_APP_API_URL,
      usersList: [],
      isLoading: false,
      id: this.$route.params.id,
    };
  },
  computed: {
    ...mapGetters(['getUser', 'getToken']),
  },
  mounted() {
    this.loadUsers();
  },
  methods: {
    async loadUsers() {
      this.isLoading = true;
      try {
        const token = this.getToken;
        const currentUserId = this.getUser.id;
        const response = await axios.get(`${this.ApiUrl}/api/v1/Activities/GetJoinActivitieIdsByActivityId/${this.id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.status === 200) {
          const joinedUsersIds = response.data;
          this.usersList = [];
          for (const userId of joinedUsersIds) {
            if (userId !== currentUserId) {
              const userName = await this.getUserName(userId);
              const profileImageSource = await this.loadProfileImageSource(userId);
              this.usersList.push({ userId, userName, profileImageSource });
            }
          }
        }
      } catch (error) {
        console.error("Error loading users:", error);
      } finally {
        this.isLoading = false;
      }
    },
    async getUserName(userId) {
      const token = this.getToken;
      try {
        const response = await axios.get(`${this.ApiUrl}/api/v1/Users/GetUser/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        return response.status === 200 ? response.data.name : '';
      } catch (error) {
        console.error("Error fetching user name:", error);
        return '';
      }
    },
    async loadProfileImageSource(userId) {
      const token = this.getToken;
      try {
        const response = await axios.get(`${this.ApiUrl}/api/v1/Images/GetImageIdByUserId/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.status === 200) {
          const imageId = response.data;
          const imageResponse = await axios.get(`${this.ApiUrl}/api/v1/Images/GetImageBlobById/${imageId}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          return `data:image/jpeg;base64,${imageResponse.data}`;
        }
      } catch (error) {
        console.error("Error loading profile image:", error);
        return null;
      }
    },
    async removeUser(user) {
      const token = this.getToken;
      try {
        const response = await axios.put(`${this.ApiUrl}/api/v1/Activities/LeaveActivitie/${this.id}/${user.userId}`, null, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.status === 200) {
          this.usersList = this.usersList.filter(u => u.userId !== user.userId);
          alert("User removed from activity successfully");
        } else {
          alert("Failed to remove user from activity");
        }
      } catch (error) {
        console.error("Error removing user:", error);
        alert("Error removing user");
      }
    },
    async markAsJoined(user) {
      const token = this.getToken;
      try {
        const response = await axios.put(`${this.ApiUrl}/api/v1/Activities/UsersJoined/${user.userId}`, null, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.status === 200) {
          alert("User marked as participated");
        } else {
          alert("Failed to mark user as participated");
        }
      } catch (error) {
        console.error("Error marking user as joined:", error);
        alert("Error marking user as joined");
      }
    },
  },
});
</script>

<style scoped>
.container {
  padding: 20px;
}
.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
}
.no-data-container {
  text-align: center;
  padding: 50px 0;
}
.no-data-text {
  font-size: 18px;
  color: #757575;
}
.user-list {
  list-style: none;
  padding: 0;
}
.user-item {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
  padding: 15px;
  border: 1px solid #ddd;
  border-radius: 10px;
  background: #f9f9f9;
}
.profile-image {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  margin-right: 15px;
}
.user-info {
  flex: 1;
}
.user-name {
  font-weight: bold;
  margin-bottom: 5px;
  display: block;
}
.action-buttons button {
  margin-right: 10px;
  padding: 5px 10px;
  border: none;
  border-radius: 5px;
  cursor: pointer;
}
.remove-button {
  background: #e74c3c;
  color: white;
}
.joined-button {
  background: #2ecc71;
  color: white;
}
</style>
