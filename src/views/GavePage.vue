<template>
  <div class="main-container"> 
    <div>
      <div class="row">
        <div class="col-lg-3">
          <div v-if="loading" class="loading">
            <Vue3Lottie :animationData="animationData" :width="200" :height="200" />
          </div>
          
          <ul v-if="!donate || donate === '[]' || donate === ''" class="no-gave-animation">
            <Vue3Lottie :animationData="noDataAnimation" :width="300" :height="300" />
            <p class="empty-message">It's empty here</p>
          </ul>
  
          <ul v-else class="gave-list">
            <li v-for="item in donateList" :key="item.id" @click="onItemTapped(item.id)" class="gave-item">
              <img :src="`data:image/jpeg;base64,${item.imageSrc}`" alt="gave Image" class="gave-image" />
              <span class="gave-name">{{ item.name }}</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>  
  
  <script>
  import axios from 'axios';
  import { Vue3Lottie } from 'vue3-lottie'
  import { defineComponent } from 'vue';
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
        donate: '',
        loading: true,
        donateList: [],
        user: null,
        noDataAnimation,
        animationData,
      };
    },
    computed: {
      ...mapGetters(['getUser']),
    },
    mounted() {
        this.getUserById();
    },
    methods: {
      async getUserById() {
      try {
        const token = this.$store.getters.getToken; 
        const userId = this.getUser?.userId;

        if (!token || !userId) {
          throw new Error("Utilisateur non authentifié ou ID non disponible.");
        }

        const response = await axios.get(`${this.ApiUrl}/api/v1/Users/GetUser/${userId}`, {
          headers: {
            Authorization: `Bearer ${token}`, 
          },
        });

        if (response.data) {
          this.user = response.data;
          this.donate = this.user.donate; 
          await this.load();
        }
      } catch (error) {
        console.error("Erreur lors de la récupération de l'utilisateur :", error);
      }
    },
    async load() {
      this.loading = true;
      try {
        if (this.donate && this.donate !== '[]') {
          const donations = this.donate.slice(0, -1).split(',');
          this.donateList = [];

          for (const donation of donations) {
            const [id, amount] = donation.trim().split(':');
            if (id && amount) {
              const token = this.$store.getters.getToken;
              const response = await axios.get(`${this.ApiUrl}/api/v1/Charities/GetCharitieDetailsByIdAsync/${id}`, {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              });

              if (response.data) {
                const donationAmount = parseInt(amount.trim()) / 100;
                const details = response.data;

                const imageResponse = await axios.get(`${this.ApiUrl}/api/v1/Images/GetImageBlobById/${details.imageId}`, {
                  headers: {
                    Authorization: `Bearer ${token}`,
                  },
                });

                if (imageResponse.data) {
                  this.donateList.push({
                    id: id.trim(),
                    name: `${details.name}`,
                    description: details.description,
                    donate: details.donate,
                    userId: details.userId,
                    imageSrc: imageResponse.data,
                  });
                }
              }
            }
          }
        }
      } catch (error) {
        console.error('Error loading donations:', error);
      } finally {
        this.loading = false;
      }
    },
    async onItemTapped(id) {
        this.$router.push({ name: 'donationdetails', params: { id } });
      }
    },
  });
  </script>  
  
<style scoped>

.main-container {
  background-color: #dd3cd6;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  min-height: 100vh;
  padding-top: 50px;
}

.row {
  width: 100%;
  display: flex;
  justify-content: center;
}

.col-lg-3 {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  max-width: 1200px;
}

.gave-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  color: white;
  gap: 15px; 
}

.gave-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 15px;
  width: 100%;
  max-width: 350px;
  background-color: white;
  color: #333; 
  border-radius: 12px; 
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  cursor: pointer;
  transition: transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out;
}

.gave-item:hover {
  transform: scale(1.05);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.3); 
}

.gave-image {
  width: 100%;
  height: auto;
  object-fit: cover;
  border-radius: 8px; 
  margin-bottom: 12px; 
}

.gave-name {
  font-size: 16px;
  font-weight: bold;
  color: #333;
  text-align: center;
}

.empty-message {
  text-align: center;
  color: white;
  margin-top: 20px;
  font-size: 24px;
}

.loading {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  width: 100%;
}

.no-gave-animation {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  width: 100%;
}

.no-gave-animation Vue3Lottie {
  margin-bottom: 20px;
}

@media (max-width: 768px) {
  .gave-item {
    max-width: 90%; 
  }

  .gave-name {
    font-size: 14px; 
  }

  .gave-image {
    height: 180px;
  }
}

</style>
