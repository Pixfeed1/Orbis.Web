<template>
  <div class="main-container">
    <header class="header">
      <div class="search-container">
        <input 
          type="text" 
          v-model="searchQuery" 
          placeholder="🔍 Search for donations by name" 
          class="search-bar"
        />
      </div>
    </header>

    <div v-if="loading" class="loading">
      <Vue3Lottie :animationData="animationData" :width="150" :height="150" />
      <p class="loading-text">Loading donations...</p>
    </div>

    <div v-else class="messages-container">
      <ul>
        <li v-for="message in filteredMessages" :key="message.id" class="message-item">
          {{ message.content }}
        </li>
      </ul>
    </div>
  </div>
</template>

<script>
import { defineComponent } from "vue";
import { Vue3Lottie } from "vue3-lottie";
import animationData from "@/assets/animations/loading.json";

export default defineComponent({
  components: {
    Vue3Lottie,
  },
  data() {
    return {
      ApiUrl: import.meta.env.VITE_APP_API_URL,
      animationData,
      messages: [],
      loading: true,
      searchQuery: "",
    };
  },
  mounted() {
    this.fetchMessages();
  },
  computed: {
    filteredMessages() {
      return this.messages.filter(
        (message) =>
          message.donation === true &&
          message.content.toLowerCase().includes(this.searchQuery.toLowerCase())
      );
    },
  },
  methods: {
    async fetchMessages() {
      try {
        const token = this.$store.getters.getToken; 
        const response = await fetch(`${this.ApiUrl}/api/v1/Messages/donations`, {
      headers: {
        Authorization: `Bearer ${token}`, 
      },
    });
    
        if (!response.ok) {
          throw new Error(
            `Network response was not ok, status: ${response.status}`
          );
        }
        const data = await response.json();
        this.messages = data;
      } catch (error) {
        console.error("Error fetching donation messages:", error);
      } finally {
        this.loading = false;
      }
    },
  },
});
</script>

<style scoped>
.main-container {
  background-color: #dd3cd6;
  color: #333;
  font-family: Arial, sans-serif;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: start;
  padding: 20px;
}

.header {
  width: 100%;
  margin-bottom: 20px;
}

.search-container {
  width: 100%;
  max-width: 400px;
  margin: 0 auto;
}

.search-bar {
  width: 100%;
  padding: 10px;
  font-size: 16px;
  border: 1px solid #ccc;
  border-radius: 25px;
  outline: none;
  transition: border-color 0.3s ease;
}

.search-bar:focus {
  border-color: #dd3cd6;
}

.loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.loading-text {
  margin-top: 10px;
  color: #666;
  font-size: 14px;
}

.messages-container {
  width: 100%;
  max-width: 600px;
  margin: 0 auto;
  background: #fff;
  box-shadow: 0px 4px 6px rgba(0, 0, 0, 0.1);
  border-radius: 10px;
  overflow: hidden;
}

ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.message-item {
  padding: 15px;
  border-bottom: 1px solid #f0f0f0;
  transition: background-color 0.2s ease;
}

.message-item:hover {
  background-color: #f8f8f8;
}

.message-item:last-child {
  border-bottom: none;
}
</style>
