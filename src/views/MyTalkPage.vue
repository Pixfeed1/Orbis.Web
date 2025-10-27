<template>
    <div class="talk-list-page">
      <div v-if="loading" class="loading">
        <Vue3Lottie :animationData="animationData" :width="200" :height="200" />
      </div>
  
      <div v-else-if="!talks.length">
        <Vue3Lottie :animationData="noDataAnimation" :width="300" :height="300" />
        <p class="empty-message">C'est vide ici</p>
      </div>
  
      <div v-else>
        <div v-for="(talk, index) in talks" :key="index" class="talk-item">
          <div class="talk-header">
            <h3>{{ talk.categories }}</h3>
            <p><strong>Début:</strong> {{ formatDate(talk.start_date) }}</p>
            <p><strong>Fin:</strong> {{ formatDate(talk.end_date) }}</p>
          </div>
  
          <div class="talk-summary">
            <p><strong>Résumé:</strong> {{ talk.summary }}</p>
          </div>
        </div>
      </div>
    </div>
  </template>
  
  <script>
  import { defineComponent } from 'vue';
  import axios from 'axios';
  import animationData from "@/assets/animations/loading.json";
  import noDataAnimation from "@/assets/animations/Empty.json";
  import { Vue3Lottie } from 'vue3-lottie';
  
  export default defineComponent({
    components: {
      Vue3Lottie,
    },
    data() {
      return {
        talks: [],
        loading: true, 
        ApiUrl: import.meta.env.VITE_APP_API_URL,
        animationData, 
        noDataAnimation, 
      };
    },
    mounted() {
      this.loadTalksByUser();
    },
    methods: {
      async loadTalksByUser() {
        try {
          const token = this.$store.getters.getToken;
          const userId = this.$store.getters.getUser.userId;
  
          const response = await axios.get(`${this.ApiUrl}/api/v1/Talk/GetTalkByUser/${userId}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
  
          if (response.status === 200) {
            this.talks = response.data;
          } else {
            alert('Impossible de charger les talks.');
          }
        } catch (error) {
          console.error('Erreur lors du chargement des talks:', error);
          alert('Une erreur s\'est produite lors de la récupération des talks.');
        } finally {
          this.loading = false; 
        }
      },
      formatDate(dateString) {
        const options = { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric',
            hour: '2-digit', 
            minute: '2-digit',
            second: '2-digit',  
            hour12: true 
        };
        return new Date(dateString).toLocaleDateString(undefined, options);
        },
    },
  });
  </script>
  
  <style scoped>
  .talk-list-page {
    padding: 20px;
    font-family: Arial, sans-serif;
  }
  
  .loading {
    text-align: center;
    margin-top: 50px;
  }
  
  .empty-message {
    text-align: center;
    font-size: 18px;
    color: gray;
    margin-top: 20px;
  }
  
  .talk-item {
    border: 1px solid #ddd;
    border-radius: 5px;
    padding: 15px;
    margin-bottom: 20px;
  }
  
  .talk-header h3 {
    margin: 0 0 10px;
  }
  
  .talk-summary p {
    margin: 0;
  }
  </style>
  