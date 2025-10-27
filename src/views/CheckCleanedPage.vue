<template>
  <div class="clean-class">
    <div v-if="loading" class="loading">
      <Vue3Lottie :animationData="animationData" :width="200" :height="200" />
    </div>
    
    <ul v-if="!loading" class="clean-list">
      <li v-for="clean in cleanWithCleanImagesId" :key="clean.id" class="clean-item">
        <div v-if="clean.images.blob || clean.cleanImagesId" class="clean-image-container">
          <div class="image-wrapper">
            <h4 class="image-title">Before</h4>
            <img v-if="clean.images.blob" 
                 :src="`data:image/jpeg;base64,${clean.images.blob}`" 
                 alt="Before Image" 
                 class="clean-image" />
            <img v-else-if="imageUrls[clean.cleanImagesId[0]]" 
                 :src="imageUrls[clean.cleanImagesId[0]]" 
                 alt="Before Image from API" 
                 class="clean-image" />
          </div>

          <div class="image-wrapper">
            <h4 class="image-title">After</h4>
            <img v-if="imageUrls[clean.cleanImagesId[0]]" 
                 :src="imageUrls[clean.cleanImagesId[0]]" 
                 alt="After Image from API" 
                 class="clean-image" />
          </div>
        </div>

        <h3 class="clean-name">{{ clean.name }}</h3>

        <div class="button-container">
          <button @click="Clean(clean.id)" class="clean-button">✅ Clean</button>
          <button @click="resetIsCleaned(clean.id)" class="reset-button">🔄 Reset</button>
        </div>
      </li>
    </ul>
  </div>
</template>

  <script>
    import { Vue3Lottie } from 'vue3-lottie'
    import animationData from "@/assets/animations/loading.json";
    import { defineComponent } from 'vue';
    import axios from 'axios';
    import noDataAnimation from "@/assets/animations/Empty.json";

    export default defineComponent({
    components: {
      Vue3Lottie,
    },
    data() {
        return {
        ApiUrl: import.meta.env.VITE_APP_API_URL,
        animationData,
        noDataAnimation,
        clean: [],
        cleanWithCleanImagesId: [],
        loading: true,
        imageUrls: {}, 
        test: []
        };
    },
    mounted() {
        this.getclean();
    },
    methods: {
      removeCleanFromList(id) {
      this.cleanWithCleanImagesId = this.cleanWithCleanImagesId.filter(clean => clean.id !== id);
    },
        async getclean() {
        try {
          const token = this.$store.getters.getToken; 
            const response = await fetch(`${this.ApiUrl}/api/v1/Clean/all`, {
        headers: {
          Authorization: `Bearer ${token}`, 
        },
      });

            const data = await response.json();
            this.clean = data;
            this.filtercleanWithCleanImagesId();
        } catch (error) {
            console.error('Error recovering clean:', error);
        } finally {
            this.loading = false;
        }
        },
        async filtercleanWithCleanImagesId() {
    this.cleanWithCleanImagesId = this.clean.filter(clean => 
      clean.cleanImagesId && 
      clean.cleanImagesId.length > 1 &&
      clean.cleanImagesId[0] !== 0 && 
      clean.cleanImagesId[1] !== 0 &&
      clean.isCleaned === false &&
      clean.onChecking === true
    );

    for (const clean of this.cleanWithCleanImagesId) {
      if (Array.isArray(clean.cleanImagesId)) {
        await this.getImageUrl(clean.cleanImagesId[0]);
      }
    }
  },
    async resetIsCleaned(id) {
    try {
      const token = this.$store.getters.getToken;
      const response = await fetch(`${this.ApiUrl}/api/v1/Clean/ResetIsCleaned/${id}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        console.log(`Clean with ID ${id} reset successfully.`);
        await this.getclean(); 
      } else {
        console.error('Error resetting IsCleaned:', response.statusText);
      }
    } catch (error) {
      console.error('Error resetting IsCleaned:', error);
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

    if (response.status === 200) {
      const imageUrl = `data:image/jpeg;base64,${response.data}`;
      this.imageUrls[id] = imageUrl;  
      console.log(`Image URL for ID ${id}:`, imageUrl);  
    } else {
      console.error('Failed to fetch image:', response.statusText);
    }
  } catch (error) {
    console.error('Error fetching image:', error);
  }
},
      async Clean(id) {
      try {
        const token = this.$store.getters.getToken; 
          const response = await fetch(`${this.ApiUrl}/api/v1/Clean/CleanedValidate/${id}`, {
          method: 'PUT',
          headers: {
          Authorization: `Bearer ${token}`, 
        },
          });
          if (response.ok) {
            this.getclean();
            this.removeCleanFromList(id);
          console.log('clean cleaned up successfully');
            } else {
            console.error('Error cleaning up clean:', response.statusText);
            }
        } catch (error) {
            console.error('Error cleaning up clean:', error);
      }
      }
    }
    });
    </script>
    
    <style scoped>
.clean-class {
  text-align: center;
  background-color: #34CF1D;
  padding: 20px;
  border-radius: 15px;
  min-height: 100vh;
}

.loading {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
}

.clean-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.clean-item {
  background-color: #fff;
  padding: 20px;
  margin-bottom: 20px;
  border-radius: 10px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  align-items: center;
  transition: transform 0.2s ease-in-out;
}

.clean-item:hover {
  transform: scale(1.05);
}

.clean-image-container {
  margin-bottom: 20px;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 20px;
}

.image-wrapper {
  text-align: center;
  max-width: 100%;
}

.image-title {
  font-size: 16px;
  font-weight: bold;
  color: #333;
  margin-bottom: 10px;
}

.clean-image {
  width: 250px; 
  height: 250px; 
  object-fit: cover; 
  border-radius: 12px;
  transition: transform 0.2s ease-in-out;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
}

.clean-image:hover {
  transform: scale(1.1);
}

.clean-name {
  font-size: 18px;
  font-weight: bold;
  color: #333;
  margin-bottom: 15px;
  text-align: center;
}

.button-container {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 15px;
  margin-top: 15px;
}

.clean-button,
.reset-button {
  padding: 10px 20px;
  border: none;
  border-radius: 10px;
  font-size: 16px;
  cursor: pointer;
  transition: background-color 0.3s ease, transform 0.2s ease;
  width: 150px;
  max-width: 90%;
}

.clean-button {
  background-color: #28a745;
  color: white;
}

.clean-button:hover {
  background-color: #218838;
  transform: scale(1.1);
}

.reset-button {
  background-color: red;
  color: white;
}

.reset-button:hover {
  background-color: #c82333;
  transform: scale(1.1);
}

@media (max-width: 768px) {
  .clean-image-container {
    flex-direction: column;
  }

  .button-container {
    flex-direction: column;
    gap: 10px;
  }

  .clean-item {
    padding: 15px;
  }

  .clean-image {
    max-width: 200px;
    max-height: 200px;
  }
}

@media (max-width: 480px) {
  .clean-name {
    font-size: 16px;
  }

  .clean-button,
  .reset-button {
    font-size: 14px;
    padding: 8px 15px;
  }
}
</style>