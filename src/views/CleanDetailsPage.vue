<template>
  <div class="page-container">
    <div class="main-container">
      <div class="clean-name">
        <img :src="this.imageUrl" alt="Clean Image" class="clean-image" />
      </div>

      <div class="action-buttons">
        <img v-if="likeItemsVisible" src="/src/images/noliked.png" @click="likeClean" class="action-icon" />
        <img v-if="cancelLikeItemsVisible" src="/src/images/like.png" @click="cancellikeClean" class="action-icon" />
        <img src="/src/images/ic_share.png" @click="shareItem" class="action-icon" />
        <img src="/src/images/block.png" @click="BlockUser" class="action-icon" />
        <img src="/src/images/flag.png" @click="toggleReportForm" class="action-icon" />
      </div>

      <h2 class="activity-title">{{ clean.name }}</h2>
      <p class="activity-description">{{ clean.description }}</p>

      <div class="profile">
        <img :src="imageProfileUrl" alt="Profile Image" class="profile-image" />
        <h2>{{ username }}</h2>
      </div>

      <div v-if="showReportForm" class="report-form">
        <select v-model="selectedReason" class="report-dropdown">
          <option v-for="reason in predefinedReasons" :value="reason">{{ reason }}</option>
        </select>
        <button @click="submitReport" class="submit-report-button">Submit Report</button>
      </div>

      <div class="button-container">
      <input
        type="file"
        id="fileInput"
        style="display: none"
        @change="handleImageChange"
      />
    <div class="button cleaned" @click="triggerFileInput">
    Cleaned 🧹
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
        clean: {},
        selectedFile: null,
        selectedImage: null,
        selectedImageURL: null,
        predefinedReasons: ["I just don't like it", "It's Spam", "Nudity or sexual clean", "False Information", "Scam or Fraud", "Bullying or harassment", "Something else"],
        showReportForm: false,
        selectedReason: null,
        likeItemsVisible: true,
        cancelLikeItemsVisible: false,
        imageUrl: '', 
        imageProfileUrl: '',
        username: ''
      };
    },
    mounted() {
      const id = this.$route.params.id;
      this.fetchcleanDetails(id);
      this.checkLiked();
    },
    computed: {
    ...mapGetters(['getUser']),
  },
    methods: {
      async shareItem() {
  try {
    const WebUrl = import.meta.env.VITE_APP_WEB_URL;
    const Link = `${WebUrl}/cleandetails/${this.clean.id}`;
      const shareData = {
        title: "Share the clean",
        text: `Discover this interesting clean: ${Link}`,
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
    async likeClean() {
    try {
      const token = this.$store.getters.getToken;
      const userId = this.getUser.userId;
      const response = await fetch(`${this.ApiUrl}/api/v1/Clean/LikeClean/${this.clean.id}/${userId}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
        }
      });

      if (response.ok) {
        this.checkLiked();
      } else {
        
      }
    } catch (error) {
      console.error('Erreur lors de la tentative de like de l\'activité:', error);
    }
  },
  async cancellikeClean() {
      try {
        const token = this.$store.getters.getToken;
        const userId = this.getUser.userId;
        const response = await fetch(`${this.ApiUrl}/api/v1/Clean/CancelCleanLiked/${this.clean.id}/${userId}`, {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`,
          }
        });

        if (response.ok) {
          this.checkLiked();
        } else {
        
        }
      } catch (error) {
        console.error('Erreur lors de la tentative d\'annulation de like de l\'activité:', error);
      }
    },
    async toggleReportForm() {
      this.showReportForm = !this.showReportForm;
    },
    async submitReport() {
      try {
        if (this.selectedReason) {
          const token = this.$store.getters.getToken;
          const requestUri = `${this.ApiUrl}/api/v1/Users/ReportUser/${this.clean.userId}`;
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
    async BlockUser() {
      try {
        const token = this.$store.getters.getToken;
        const userId = this.getUser.userId;
        const response = await fetch(`${this.ApiUrl}/api/v1/Users/BlockUser/${this.charitie.userId}/${userId}`, {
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
    async checkLiked() {
    try {
      const token = this.$store.getters.getToken;
        const userId = this.getUser.userId;
        const responseLiked = await fetch(`${this.ApiUrl}/api/v1/Users/LikedByUsers/${userId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

        if (responseLiked.ok) {
            const likedclean = await responseLiked.json();

            if (likedclean.includes(this.clean.id)) {
                this.likeItemsVisible = false;
                this.cancelLikeItemsVisible = true;
            } else {
                this.likeItemsVisible = true;
                this.cancelLikeItemsVisible = false;
            }
        } else {
          
        }
    } catch (error) {
        console.error('Erreur lors de la vérification des activités aimées et rejointes par l\'utilisateur:', error);
    }
  },
  async uploadImage() {
      try {
        const data = {
          "id": 0,
          "category_id": 2,
          "blob": this.selectedImageURL.split(',')[1]
        }
        const token = this.$store.getters.getToken;
        const response = await axios.post(`${this.ApiUrl}/api/v1/Images`, data, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

        console.log("response",response)
        return response.data.id;
      } catch (error) {
        console.error('Error uploading image:', error);
        throw error;
      }
    },
    triggerFileInput() {
    document.getElementById("fileInput").click();
  },
  async handleImageChange(event) {
    const file = event.target.files[0];

    if (!file) {
      console.error("Aucun fichier sélectionné.");
      return;
    }

    this.selectedImage = file;

    const reader = new FileReader();
    reader.onload = () => {
      this.selectedImageURL = reader.result;
      this.sendCleaned();
    };
    reader.readAsDataURL(file);
  },
    async sendCleaned() {
    try {
    const imageId = await this.uploadImage();
    const userId = this.getUser.userId;

    const imageIdsArray = Array.isArray(imageId) ? imageId : [imageId];

    imageIdsArray.push(userId);

    const token = this.$store.getters.getToken;

    const response = await fetch(`${this.ApiUrl}/api/v1/Clean/UpdateCleanImagesId/${this.clean.id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(imageIdsArray),
    });

    if (!response.ok) {
      alert("Not published");
      throw new Error(`Network response was not ok, status: ${response.status}`);
    }

    const data = await response.json();
    alert("Published successfully");
  } catch (error) {
    console.error('Error publishing clean:', error);
    alert("Published successfully");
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
    if (userId) {
      const token = this.$store.getters.getToken;
      const response = await axios.get(`${this.ApiUrl}/api/v1/Users/GetUserName/${userId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    
      if (response.status == 200) {
        return response.data;
      }
    }
    return 'Utilisateur inconnu';
  } catch (error) {
    console.error('Erreur lors de la récupération du nom d\'utilisateur :', error);
    return 'Utilisateur inconnu';
  }
},
      async fetchcleanDetails(id) {
        try {
          const token = this.$store.getters.getToken;
          const response = await fetch(`${this.ApiUrl}/api/v1/clean/${id}`,{
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
  
          if (!response.ok) {
            throw new Error(`Network response was not ok, status: ${response.status}`);
          }
  
          const data = await response.json();
          this.clean = data;
          await this.getImageUrl(this.clean.imagesId);
          this.imageProfileUrl = await this.loadProfileImage(this.clean.userId);
          this.username = await this.getUsername(this.clean.userId);
        } catch (error) {
          console.error('Error fetching clean details:', error);
        } finally {
          this.loading = false;
        }
      },
    },
  };
  </script>
  
  <style scoped>
  .page-container {
    background-color: #34CF1D; 
    min-height: 100vh;
    display: flex;
    justify-content: center;
    align-items: center;
  }
  
  .main-container {
    background-color: #d4f1c3;
    padding: 20px;
    border-radius: 10px;
    max-width: 800px;
    margin: 0 auto;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    width: 100%;
  }
  
  .clean-name {
    margin-bottom: 15px;
  }
  
  .clean-image {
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
    display: flex;
    justify-content: center;
    align-items: center;
    margin-bottom: 15px;
  }
  
  .activity-description {
    font-family: 'Roboto', sans-serif;
    font-size: 16px;
    color: #555;
    line-height: 1.5;
    display: flex;
    justify-content: center;
    align-items: center;
    margin-bottom: 15px;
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
  
  .cleaned {
    background-color: darkorange;
  }
  
  .button:hover {
    opacity: 0.9;
  }
  
  .cleaned:hover {
    background-color: #e67e22;
  }
  </style>
  