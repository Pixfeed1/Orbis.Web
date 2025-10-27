<template>
<div class="center-container">
      <p>Processing your subscription...</p>
    </div>
  </template>
  
  <script>
  import axios from 'axios';
  import { mapGetters } from 'vuex';
  
  export default {
    ApiUrl() {
      return import.meta.env.VITE_APP_API_URL; 
    },
    name: 'SubscriptionConfirmationPage',
    computed: {
      ...mapGetters(['getUser']),
    },
    async mounted() {
      const userId = this.getUser.userId;
      const sessionId = this.$route.query.session_id; 
  
      if (sessionId) {
        await this.confirmSubscription(sessionId, userId);
        this.$router.push('/settings');
      }
    },
    methods: {
      async confirmSubscription(sessionId, userId) {
        try {
          const token = this.$store.getters.getToken;
          const response = await axios.get(
            `${this.ApiUrl}/api/v1/Users/SubscriptionConfirmation`,
            {
              params: {
                sessionId,
                id: userId,
              },
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );
  
          if (response.status === 200) {
            alert('Subscription confirmed!');
          } else {
            alert('Error confirming subscription.');
          }
        } catch (error) {
          alert(`Erreur : ${error.message}`);
        }
      },
    },
  };
  </script>
  

<style scoped>
.center-container {
  display: flex;
  justify-content: center; 
  align-items: center;     
  height: 100vh;          
  text-align: center;      
  font-size: 20px;         
}
</style>