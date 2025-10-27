<template>
  <div class="main-container">
    <div>
      <div class="row">
        <div class="col-lg-3">
          <div v-if="loading" class="loading">
            <Vue3Lottie :animationData="animationData" :width="200" :height="200" />
          </div>

          <ul v-else-if="charities.length === 0" class="no-charities-animation">
            <Vue3Lottie :animationData="noDataAnimation" :width="300" :height="300" />
            <p class="empty-message">It's empty here</p>
          </ul>

          <ul v-if="!loading" class="charitie-list">
            <li v-for="charitie in charities" :key="charitie.id" @click="goTocharitieDetails(charitie.id)" class="charitie-item">
              <div class="charitie-content">
                <div v-if="charitie.images.blob" class="charitie-image-container">
                  <img :src="`data:image/jpeg;base64,${charitie.images.blob}`" alt="charitie Image" class="charitie-image" />
                </div>
                
                <div class="charitie-details">
                  <div class="charitie-name">{{ charitie.name }}</div>
                  <div class="charitie-date">{{ formatDate(charitie.start_date) }}</div>
                  <div class="charitie-actions">
                    <img :src="`src/images/update.png`" class="action-icon" @click.stop="updateCharitie(charitie.id)" />
                    <img :src="`src/images/delete.png`" class="action-icon" @click.stop="deleteCharitie(charitie.id)" />
                    <img :src="`src/images/donation.png`" class="action-icon" @click.stop="recoverMoney(charitie)" />
                  </div>
                </div>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex';
import { defineComponent } from 'vue';
import { Vue3Lottie } from 'vue3-lottie'
import animationData from "@/assets/animations/loading.json";
import axios from 'axios';
import noDataAnimation from "@/assets/animations/Empty.json";

export default defineComponent({
  components: {
    Vue3Lottie,
  },
  data() {
    return {
      ApiUrl: import.meta.env.VITE_APP_API_URL,
      noDataAnimation,
      animationData,
      imageUrl: '', 
      charities: [],
      loading: true,
    };
  },
  computed: {
    ...mapGetters(['getUser']),
  },
  mounted() {
    this.fetchcharities();
  },
  methods: {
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
    async fetchcharities() {
    try {
      const token = this.$store.getters.getToken; 
    const userId = this.getUser.userId;
    const response = await axios.get(`${this.ApiUrl}/api/v1/Charities/all`, {
        headers: {
          Authorization: `Bearer ${token}`, 
        },
      });

    const data = await response?.data;
    this.charities = data.filter(charitie => charitie.userId === userId);
  } catch (error) {
    console.error('Error fetching charities:', error);
  } finally {
    this.loading = false;
  }
    },
    goTocharitieDetails(id) {
      this.$router.push({ name: 'donationdetails', params: { id } });
    },
    updateCharitie(id) {
      this.$router.push({ name: 'updatecharitie', params: { id } });
    },
    async deleteCharitie(charitieId) {
      try {
        const token = this.$store.getters.getToken; 
        const response = await axios.delete(`${this.ApiUrl}/api/v1/Charities/${charitieId}`, {
        headers: {
          Authorization: `Bearer ${token}`, 
        },
      });

        if (response.status === 200) {
          await this.fetchActivities();
          alert("Charitie deleted successfully");
        } else {
          alert("Failed to delete charitie");
        }
      } catch (error) {
        console.error('Error deleting charitie:', error);
        alert("An error occurred while deleting charitie");
      }
    },
    async recoverMoney(charity) {
      try {
        const token = this.$store.getters.getToken; 
        const userId = this.getUser.userId;
        const userConfirmed = confirm("Are you sure you want to recover the money?");
        if (userConfirmed) {
          const userEmail = this.getUser.email;;
          const messagesModel = {
            content: `${userEmail} : ${charity.text}`,
            userId: userId,
            donation: true,
          };
          const response = await axios.post(`${this.ApiUrl}/api/v1/Messages`, messagesModel, {
        headers: {
          Authorization: `Bearer ${token}`, 
        },
      });
      
          if (response.status === 200) {
            alert("Your request has been sent");
          } else {
            alert("Your request has not been sent");
          }
        }
      } catch (error) {
        console.error('Error recovering charity:', error);
        alert("An error occurred while sending the request");
      }
    },
    formatDate(date) {
      return date; 
    },
  },
});
</script>


<style scoped>
.main-container {
  background-color: #DD3CD6;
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

.charitie-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 20px; 
  align-items: center;
}

.charitie-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 15px;
  width: 100%;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  transition: transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out;
}

.charitie-item:hover {
  transform: scale(1.05);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
}

.charitie-content {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.charitie-image-container {
  width: 300px;
  height: 200px;
  margin-bottom: 15px;
}

.charitie-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 8px;
}

.charitie-details {
  text-align: center;
  color: white;
}

.charitie-name {
  font-size: 18px;
  font-weight: bold;
  color: #333;
}

.charitie-date {
  font-size: 14px;
  color: #666;
  margin-top: 5px;
}

.charitie-actions {
  margin-top: 10px;
  display: flex;
  gap: 15px; 
  justify-content: center;
}

.action-icon {
  width: 30px;
  height: 30px;
  cursor: pointer;
  transition: transform 0.3s ease;
}

.action-icon:hover {
  transform: scale(1.1);
}

.empty-message {
  text-align: center;
  color: white;
  margin-top: 10px;
  font-size: 25px;
}

.loading {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  width: 100%;
}

.no-charities-animation {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

@media (max-width: 768px) {
  .col-lg-3 {
    width: 100%;
  }

  .charitie-image-container {
    width: 90%;
    height: 180px;
  }

  .charitie-name {
    font-size: 16px;
  }

  .charitie-date {
    font-size: 12px;
  }

  .action-icon {
    width: 25px;
    height: 25px;
  }
}
</style>