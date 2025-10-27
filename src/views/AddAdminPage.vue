<template>
  <div class="main-container">
    <div v-if="loading" class="loading">
      <Vue3Lottie :animationData="animationData" :width="200" :height="200" />
    </div>
    <div v-else>
      <div class="set-admin">
        <input v-model="email" type="email" placeholder="User's email to set as Admin" />
        <button @click="setAdmin">Set as Admin</button>
      </div>
      <ul class="user-list">
        <li v-for="user in adminUsers" :key="user.id" class="user-item">
          <div class="user-info">
            <h2 class="user-name">{{ user.name }}</h2>
            <p class="user-email">{{ user.email }}</p>
            <p class="user-number">Phone: {{ user.number || 'N/A' }}</p>
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>
  
  <script>
import { defineComponent } from 'vue';
import { Vue3Lottie } from 'vue3-lottie';
import animationData from "@/assets/animations/loading.json";

  export default defineComponent({
  components: {
    Vue3Lottie,
  },
  data() {
    return {
      ApiUrl: import.meta.env.VITE_APP_API_URL,
      animationData,
      users: [],
      loading: true,
      email: '',
    };
  },
  computed: {
    adminUsers() {
      return this.users.filter(user => user.admin === true);
    }
  },
  mounted() {
    this.fetchUsers();
  },
    methods: {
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
        this.users = await response.json();
      } catch (error) {
        console.error('Error fetching users:', error);
      } finally {
        this.loading = false;
      }
    },
      async setAdmin() {
        try {
          const token = this.$store.getters.getToken;
            const response = await fetch(`${this.ApiUrl}/api/v1/Users/SetAdminByEmail/${this.email}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
               Authorization: `Bearer ${token}`, 
            },
          });
  
          if (response.ok) {
            alert("Successfuly added");
            const data = await response.json();
            console.log(data);
          } else {
            alert("Error");
          }
        } catch (error) {
          alert("Error");
        }
    },
  },
});
</script>
  
 
<style scoped>
.main-container {
  max-width: 100%;
  margin: 0 auto;
  padding: 20px;
  text-align: center;
  background-color: #f9f9f9;
}

.loading {
  margin-top: 50px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.user-list {
  list-style: none;
  padding: 0;
}

.user-item {
  display: flex;
  align-items: center;
  padding: 15px;
  margin: 10px 0;
  border-radius: 8px;
  background-color: #fff;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.user-info {
  text-align: left;
  color: #333;
}

.user-name {
  font-size: 18px;
  font-weight: bold;
}

.user-email,
.user-number {
  font-size: 14px;
  color: #666;
}

.set-admin {
  margin-top: 20px;
  display: flex;
  gap: 10px;
  justify-content: center;
}

input[type="email"] {
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 5px;
  width: 300px;
}

button {
  padding: 8px 12px;
  background-color: #BE33FF;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  transition: background-color 0.3s;
}

button:hover {
  opacity: 0.8;
}
</style>
