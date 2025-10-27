<template>
  <div class="main-container">
    <div class="header">
      <input type="text" v-model="searchQuery" placeholder="Search by name" class="search-bar">
    </div>
    <div v-if="loading" class="loading">
      <Vue3Lottie :animationData="animationData" :width="200" :height="200" />
    </div>
    <div v-else>
      <ul class="user-list">
        <li v-for="user in filteredUsers" :key="user.id" class="user-item">
          <div class="user-details" @click="navigateToUserProfile(user.id)">
            <span class="user-name">{{ user.name }}</span>
            <span class="user-info">{{ user.email }} | {{ user.number }}</span>
          </div>
          <div class="action-buttons">
          <button class="block-button" @click="blockUser(user.id)" v-if="!user.blocked">Block</button>
          <button class="unblock-button" @click="unblockUser(user.id)" v-if="user.blocked">Unblock</button>
          <button class="delete-button" @click="deleteUser(user.id)">Delete</button>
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
  
  export default defineComponent({
    components: {
      Vue3Lottie
    },
    data() {
      return {
        ApiUrl: import.meta.env.VITE_APP_API_URL,
        animationData,
        users: [],
        loading: true,
        searchQuery: '' 
      };
    },
    mounted() {
      this.fetchUsers();
    },
    computed: {
      filteredUsers() {
        return this.users.filter(user => user.name.toLowerCase().includes(this.searchQuery.toLowerCase()));
      }
    },
    methods: {
        navigateToUserProfile(userId) {
          this.$router.push({ path: `/userprofile/${userId}` });

    },
      async fetchUsers() {
        try {
          const token = this.$store.getters.getToken; 
          const response = await fetch(`${this.ApiUrl}/api/v1/Users/all`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });

          if (!response.ok) {
            throw new Error(`Network response was not ok, status: ${response.status}`);
          }
          const data = await response.json();
          this.users = data;
        } catch (error) {
          console.error('Error fetching users:', error);
        } finally {
          this.loading = false;
        }
      },
      async blockUser(userId) {
        try {
          const token = this.$store.getters.getToken; 
          const response = await fetch(`${this.ApiUrl}/api/v1/Users/BlockUserData/${userId}`, {
            method: 'PUT',
            headers: {
              Authorization: `Bearer ${token}`, 
          },
          });
          if (!response.ok) {
            throw new Error(`Failed to block user, status: ${response.status}`);
          }
          await this.fetchUsers();
        } catch (error) {
          console.error('Error blocking user:', error);
        }
      },
      async unblockUser(userId) {
      try {
        const token = this.$store.getters.getToken; 
        const response = await fetch(`${this.ApiUrl}/api/v1/Users/UnblockUserData/${userId}`, {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`, 
          },
        });
        if (!response.ok) {
          throw new Error(`Failed to unblock user, status: ${response.status}`);
        }
        const userIndex = this.users.findIndex(user => user.id === userId);
        if (userIndex !== -1) {
          this.users[userIndex].blocked = false;
        }
      } catch (error) {
        console.error('Error unblocking user:', error);
      }
    },
      async deleteUser(userId) {
        try {
          const token = this.$store.getters.getToken; 
          const response = await fetch(`${this.ApiUrl}/api/v1/Users/UsersEntityDelete/${userId}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`, 
            },
          });
          if (!response.ok) {
            throw new Error(`Failed to delete user, status: ${response.status}`);
          }
          await this.fetchUsers();
        } catch (error) {
          console.error('Error deleting user:', error);
        }
      },
    },
  });
  </script>
  
<style scoped>
.main-container {
  background-color: #1E1E1E;
  min-height: 100vh;
  color: white;
  padding: 20px;
  font-family: Arial, sans-serif;
}

.header {
  display: flex;
  justify-content: center;
  padding: 10px;
  background-color: #BE33FF;
  border-radius: 5px;
  margin-bottom: 20px;
}

.search-bar {
  width: 80%;
  max-width: 400px;
  height: 35px;
  padding: 5px 15px;
  background-color: White;
  border: none;
  border-radius: 20px;
  color: black;
  font-size: 16px;
}

.loading {
  text-align: center;
  margin-top: 20px;
}

.user-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.user-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 15px;
  background-color: #2D2D2D;
  margin-bottom: 10px;
  border-radius: 8px;
  transition: background-color 0.2s;
}

.user-item:hover {
  background-color: #3D3D3D;
}

.user-details {
  flex-grow: 1;
  cursor: pointer;
}

.user-name {
  font-size: 18px;
  font-weight: bold;
  color: #BE33FF;
}

.user-info {
  display: block;
  font-size: 14px;
  color: #CCCCCC;
  margin-top: 4px;
}

.action-buttons {
  display: flex;
  gap: 10px;
}

button {
  padding: 8px 15px;
  border: none;
  border-radius: 5px;
  font-size: 14px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.block-button {
  background-color: #FF5722;
  color: white;
}

.block-button:hover {
  background-color: #E64A19;
}

.unblock-button {
  background-color: #4CAF50;
  color: white;
}

.unblock-button:hover {
  background-color: #388E3C;
}

.delete-button {
  background-color: #F44336;
  color: white;
}

.delete-button:hover {
  background-color: #D32F2F;
}

@media screen and (max-width: 768px) {
  .main-container {
    padding: 10px;
  }

  .search-bar {
    width: 100%;
    max-width: none;
    font-size: 14px;
    padding: 5px 10px;
  }

  .user-item {
    flex-direction: column;
    align-items: flex-start;
    padding: 10px;
  }

  .user-details {
    margin-bottom: 10px;
  }

  .action-buttons {
    flex-direction: column;
    gap: 5px;
    width: 100%;
  }

  button {
    width: 100%;
    font-size: 12px;
    padding: 6px 10px;
  }
}

@media screen and (max-width: 480px) {
  .user-name {
    font-size: 16px;
  }

  .user-info {
    font-size: 12px;
  }
}

</style>