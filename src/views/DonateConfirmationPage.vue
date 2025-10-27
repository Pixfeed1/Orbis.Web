<template>
    <div class="center-container">
      <p>Processing your donation...</p>
    </div>
  </template>
  
  <script>
  import axios from 'axios';
  import { mapGetters } from 'vuex';
  
  export default {
    name: 'SubscriptionConfirmationPage',
    data() {
      return {
        ApiUrl: import.meta.env.VITE_APP_API_URL,
      };
    },
    computed: {
      ...mapGetters(['getUser']),
    },
    async mounted() {
      await this.updateUsersDonation();  
      await this.incrementPoint();
    },
    methods: {
      async updateUsersDonation() {
        try {
          const token = this.$store.getters.getToken; 
          const loginUserId = this.getUser.userId;
          const charitieID = this.$route.query.charitieId; 
          const currency = this.$route.query.currency;
  
          const updateModel = {
            usersDonationId: loginUserId,
            currency: currency, 
          };
  
          const response = await axios.put(
            `${this.ApiUrl}/api/v1/Charities/UpdateUsersDonation/${charitieID}`,
            updateModel, {
              headers: {
                Authorization: `Bearer ${token}`, 
              },
            });
  
          if (response.status === 200) {
            alert('Your donation was made successfully');
            this.$router.push('/charities');
          } else {
            alert('Error confirming donation.');
            this.$router.push('/charities');
          }
        } catch (error) {
          console.error('Error updating donation information:', error);
          alert('Error confirming donation.');
          this.$router.push('/charities');
        }
      },
      async incrementPoint() {
        try {
          const token = this.$store.getters.getToken; 
          const loginUserId = this.getUser.userId;
          const response = await axios.put(
            `${this.ApiUrl}/api/v1/Users/IncrementPoint/${loginUserId}`, {
      headers: {
        Authorization: `Bearer ${token}`, 
      },
    });
  
          if (response.status === 200) {
            console.log('Point incremented successfully');
          } else {
            console.log('Failed to increment point');
          }
        } catch (error) {
          console.error('Error incrementing point:', error);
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