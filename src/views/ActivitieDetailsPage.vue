<template>
  <div class="page-container"> 
    <div class="main-container"> 
      <div class="activity-name">
        <img :src="this.imageUrl" alt="Activity Image" class="activity-image" />
      </div>

      <div class="action-buttons">
        <img v-if="likeItemsVisible" src="/src/images/noliked.png" @click="likeActivity" class="action-icon" />
        <img v-if="cancelLikeItemsVisible" src="/src/images/like.png" @click="cancelActivityLiked" class="action-icon" />
        <img src="/src/images/ic_share.png" @click="shareItem" class="action-icon" />
        <img src="/src/images/block.png" @click="BlockUser" class="action-icon" />
        <img src="/src/images/flag.png" @click="toggleReportForm" class="action-icon" />
      </div>

      <h2 class="activity-title">{{ activity.name }}</h2>
      <p class="activity-description">{{ activity.description }}</p>

      <div class="profile">
        <img :src="imageProfileUrl" alt="Image de profil" class="profile-image" />
        <h2>{{ username }}</h2>
      </div>

      <div v-if="showReportForm" class="report-form">
        <select v-model="selectedReason" class="report-dropdown">
          <option v-for="reason in predefinedReasons" :value="reason">{{ reason }}</option>
        </select>
        <button @click="submitReport" class="submit-report-button">Submit Report</button>
      </div>

      <div class="button-container">
        <div v-if="joinedItemsVisible" @click="joinActivity" class="button join">
          Join 🤝
        </div>
        <div v-if="cancelJoinItemsVisible" @click="cancelJoinActivity" class="button leave">
          Leave 👋
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex';
import axios from 'axios';

export default {
  props: ['id'],
  data() {
    return {
      ApiUrl: import.meta.env.VITE_APP_API_URL,
      activity: {},
      predefinedReasons: ["I just don't like it", "It's Spam", "Nudity or sexual activity", "False Information", "Scam or Fraud", "Bullying or harassment", "Something else"],
      showReportForm: false,
      selectedReason: null,
      likeItemsVisible: true,
      cancelLikeItemsVisible: false,
      joinedItemsVisible: true,
      cancelJoinItemsVisible: false,
      imageUrl: '', 
      imageProfileUrl: '',
      username: ''
    };
  },
  mounted() {
    const id = this.$route.params.id;
    this.fetchActivityDetails(id);
    this.checkLikedAndJoined();
  },
  computed: {
    ...mapGetters(['getUser']),
  },
  methods: {
    async shareItem() {
  try {
    const WebUrl = import.meta.env.VITE_APP_WEB_URL;
    const Link = `${WebUrl}/activitiesdetails/${this.activity.id}`;
      const shareData = {
        title: "Share the activity",
        text: `Discover this interesting activity: ${Link}`,
        url: Link,
      };

    if (navigator.share) {
      await navigator.share(shareData);
      console.log('Activity shared successfully');
    } else {
      await navigator.clipboard.writeText(window.location.href);
      alert('Le lien de l\'activité a été copié dans le presse-papier !');
    }
  } catch (error) {
    console.error('Erreur lors du partage de l\'activité :', error);
  }
},
    async likeActivity() {
    try {
      const token = this.$store.getters.getToken;
      const userId = this.getUser.userId;
      const response = await fetch(`${this.ApiUrl}/api/v1/Activities/LikeActivitie/${this.activity.id}/${userId}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
        }
      });

      if (response.ok) {
        this.checkLikedAndJoined();
      } else {
        
      }
    } catch (error) {
      console.error('Erreur lors de la tentative de like de l\'activité:', error);
    }
  },
  async cancelActivityLiked() {
      try {
        const token = this.$store.getters.getToken;
        const userId = this.getUser.userId;
        const response = await fetch(`${this.ApiUrl}/api/v1/Activities/CancelActivitieLiked/${this.activity.id}/${userId}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
        }
      });

        if (response.ok) {
          this.checkLikedAndJoined();
        } else {
        
        }
      } catch (error) {
        console.error('Erreur lors de la tentative d\'annulation de like de l\'activité:', error);
      }
    },
  async joinActivity() {
    try {
      const token = this.$store.getters.getToken;
        const userId = this.getUser.userId;
        const response = await fetch(`${this.ApiUrl}/api/v1/Activities/JoinActivitie/${this.activity.id}/${userId}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
        }
      });

        if (response.ok) {
            this.checkLikedAndJoined();
        } else {
        }
    } catch (error) {
        console.error('Erreur lors de la tentative de rejoindre l\'activité:', error);
    }
},
    async cancelJoinActivity() {
      try {
        const token = this.$store.getters.getToken;
        const userId = this.getUser.userId;
        const response = await fetch(`${this.ApiUrl}/api/v1/Activities/LeaveActivitie/${this.activity.id}/${userId}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
        }
      });

        if (response.ok) {
          this.checkLikedAndJoined();
        } else {
        
        }
      } catch (error) {
        console.error('Erreur lors de la tentative d\'annulation de like de l\'activité:', error);
      }
    },
    async BlockUser() {
      try {
        const token = this.$store.getters.getToken;
        const userId = this.getUser.userId;
        const response = await fetch(`${this.ApiUrl}/api/v1/Users/BlockUser/${this.activity.userId}/${userId}`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          
        } else {
        
        }
      } catch (error) {
        console.error('Erreur lors de la tentative d\'annulation de like de l\'activité:', error);
      }
    },
    async submitReport() {
      try {
        if (this.selectedReason) {
          const token = this.$store.getters.getToken;
          const requestUri = `${this.ApiUrl}/api/v1/Users/ReportUser/${this.activity.userId}`;
          const response = await fetch(requestUri, {
            method: 'PUT',
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });

          if (response.ok) {
            this.$emit('success', `Successfully reported this user for: ${this.selectedReason}`);
            this.$router.go(); 
          } else {
            this.$emit('error', 'Failed to report this user');
          }
        }
      } catch (error) {
        console.error('Error reporting user:', error);
      }
    },
    async fetchActivityDetails(id) {
      try {
        const token = this.$store.getters.getToken;
        const response = await fetch(`${this.ApiUrl}/api/v1/Activities/${id}`,{
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

        if (!response.ok) {
          throw new Error(`Network response was not ok, status: ${response.status}`);
        }

        const data = await response.json();
        this.activity = data;
        await this.getImageUrl(this.activity.imagesId);
        this.imageProfileUrl = await this.loadProfileImage(this.activity.userId);
        this.username = await this.getUsername(this.activity.userId);
      } catch (error) {
        console.error('Error fetching activity details:', error);
      } finally {
        this.loading = false;
      }
    },
    async loadProfileImage(userId) {
  try {
    const token = this.$store.getters.getToken; 
    const response = await axios.get(`${this.ApiUrl}/api/v1/Images/GetImageIdByUserId/${userId}`, {
      headers: {
        Authorization: `Bearer ${token}`, 
      },
    });

    const imageId = response.data;
    const response2 = await axios.get(`${this.ApiUrl}/api/v1/Images/GetImageBlobById/${imageId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    
    const imageData = response2.data;
    return `data:image/jpeg;base64,${imageData}`;
  } catch (error) {
    console.error('Erreur lors du chargement de l\'image de profil :', error);
    return null;
  }
},
async getUsername(userId) {
  try {
    const token = this.$store.getters.getToken; 
    if (userId) {
      const response = await axios.get(`${this.ApiUrl}/api/v1/Users/GetUserName/${userId}`, {
        headers: {
          Authorization: `Bearer ${token}`, 
        },
      });

      if (response.status === 200) {
        return response.data;
      }
    }
    return 'Unknown user';
  } catch (error) {
    console.error('Erreur lors de la récupération du nom d\'utilisateur :', error);
    return 'Unknown user';
  }
},
async getImageUrl(id) {
  try {   
    const token = this.$store.getters.getToken;
    const response = await axios.get(`${this.ApiUrl}/api/v1/Images/GetImageBlobById/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`, 
      },
    });
    this.imageUrl = `data:image/jpeg;base64,${response.data}`;
  } catch (error) {
    console.error('Error fetching image:', error);
  }
},
    async toggleReportForm() {
      this.showReportForm = !this.showReportForm;
    },
    async checkLikedAndJoined() {
    try {
      const token = this.$store.getters.getToken;
        const userId = this.getUser.userId;
        const responseLiked = await fetch(`${this.ApiUrl}/api/v1/Users/LikedByUsers/${userId}`, {
      headers: {
        Authorization: `Bearer ${token}`, 
      },
    });
        const responseJoined = await fetch(`${this.ApiUrl}/api/v1/Activities/JoinActivitieId/${userId}`, {
      headers: {
        Authorization: `Bearer ${token}`, 
      },
    });

        if (responseLiked.ok && responseJoined.ok) {
            const likedActivities = await responseLiked.json();
            const joinedActivities = await responseJoined.json();

            if (likedActivities.includes(this.activity.id)) {
                this.likeItemsVisible = false;
                this.cancelLikeItemsVisible = true;
            } else {
                this.likeItemsVisible = true;
                this.cancelLikeItemsVisible = false;
            }

            if (joinedActivities.includes(this.activity.id)) {
                this.joinedItemsVisible = false;
                this.cancelJoinItemsVisible = true;
            } else {
                this.joinedItemsVisible = true;
                this.cancelJoinItemsVisible = false;
            }
        } else {
          
        }
    } catch (error) {
        console.error('Erreur lors de la vérification des activités aimées et rejointes par l\'utilisateur:', error);
    }
  },
  }
};
</script>

<style scoped>
.page-container {
  background-color: #fdb213; 
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
}

.main-container {
  background-color: #ffe8a1; 
  padding: 20px;
  border-radius: 10px;
  max-width: 800px;
  margin: 0 auto;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  width: 100%;
}

.activity-image {
  width: 100%;
  max-width: 350px;
  height: auto;
  border-radius: 12px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  display: block; 
  margin: 20px auto; 
  width: 350px;
  text-align: center;
}

.activity-title {
  font-family: 'Roboto', sans-serif;
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin-top: 20px;
  margin-bottom: 15px;
  text-align: center; 
  display: block; 
  width: 100%; 
}

.activity-description {
  font-family: 'Roboto', sans-serif;
  font-size: 16px;
  color: #555;
  line-height: 1.5;
  margin-bottom: 15px;
  word-wrap: break-word; 
  overflow-wrap: break-word; 
  text-align: center; 
  max-width: 100%; 
  padding: 0 10px; 
}

.profile {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 20px;
}

.profile-image {
  height: 50px;
  width: 50px;
  border-radius: 50%;
  margin-right: 10px;
}

.action-buttons {
  display: flex;
  justify-content: center;
  gap: 15px;
  margin-top: 20px;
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

.report-form {
  margin-top: 20px;
}

.report-dropdown {
  width: 100%;
  padding: 10px;
  border-radius: 5px;
  border: 1px solid #ccc;
}

.submit-report-button {
  width: 100%;
  padding: 10px;
  background-color: #fdb213;
  border: none;
  border-radius: 5px;
  color: white;
  cursor: pointer;
  margin-top: 10px;
}

.submit-report-button:hover {
  background-color: #e79f11;
}

.button-container {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 30px;
}

.button {
  width: 300px;
  height: 50px;
  border-radius: 25px;
  color: white;
  font-size: 18px;
  font-weight: bold;
  text-align: center;
  cursor: pointer;
  display: flex;
  justify-content: center;
  align-items: center;
  transition: background-color 0.3s;
}

.join {
  background-color: darkorange;
}

.leave {
  background-color: #f44336;
}

.button:hover {
  opacity: 0.9;
}

.join:hover {
  background-color: #e67e22;
}

.leave:hover {
  background-color: #e53935;
}
</style>