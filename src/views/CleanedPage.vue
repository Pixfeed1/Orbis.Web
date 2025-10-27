<template>
  <div class="main-container">
    <div class="content-wrapper">
      <div v-if="loading" class="loading">
        <Vue3Lottie :animationData="animationData" :width="200" :height="200" />
      </div>
      <ul v-else-if="filteredClean.length === 0" class="no-filteredClean-animation">
        <Vue3Lottie :animationData="noDataAnimation" :width="300" :height="300" />
        <p class="empty-message">It's empty here</p>
      </ul>
      <ul v-if="!loading" class="clean-list">
        <li v-for="clean in filteredClean" :key="clean.id" @click="goToCleanDetails(clean.id)">
          <div class="clean-item">
            <div v-if="clean.images.blob" class="clean-image-container">
              <img :src="`data:image/jpeg;base64,${clean.images.blob}`" alt="Clean Image" class="clean-image" />
            </div>
            <div class="clean-details">
              <div class="clean-name">{{ clean.name }}</div>
            </div>
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>
  
  <script>
  import { mapGetters } from 'vuex';
  import { defineComponent } from 'vue';
  import { Vue3Lottie } from 'vue3-lottie';
  import animationData from "@/assets/animations/loading.json";
  import noDataAnimation from "@/assets/animations/Empty.json";
  import SearchBar from '@/components/SearchBar.vue';
  import axios from 'axios';
  
  export default defineComponent({
    components: {
      SearchBar,
      Vue3Lottie,
    },
    data() {
      return {
        ApiUrl: import.meta.env.VITE_APP_API_URL,
        animationData,
        noDataAnimation,
        searchText: '',
        clean: [],
        loading: true,
      };
    },
    computed: {
      filteredClean() {
        return this.clean.filter(clean => {
          return this.isCleanInSearchText(clean);
        });
      },
      ...mapGetters(['getUser']),
    },
    mounted() {
      this.fetchClean();
    },
    methods: {
      isCleanInSearchText(clean) {
        if (!this.searchText) return true;
        return clean.location.toLowerCase().includes(this.searchText.toLowerCase());
      },
      filterByLocation(searchText) {
        this.searchText = searchText;
      },
      async fetchClean() {
        try {
          const token = this.$store.getters.getToken;
          const axiosResponse = await axios.get(`${this.ApiUrl}/api/v1/Clean/all`, {
          headers: {
          Authorization: `Bearer ${token}`,
        },
        });
          const data = axiosResponse.data;
  
          const userId = this.getUser.userId;
          const userResponse = await fetch(`${this.ApiUrl}/api/v1/Users/GetUser/${userId}`);
          if (!userResponse.ok) {
            throw new Error(`Failed to fetch user data, status: ${userResponse.status}`);
          }
          const userData = await userResponse.json();
          const blockedUserIds = userData?.Blocked_Users?.map(user => user.id) || [];
  
          this.clean = data.filter(clean => {
            return !blockedUserIds.includes(clean.UserId) && 
                   clean.cleanImagesId != null &&
                   clean.cleanImagesId.length > 0 &&
                   clean.cleanImagesId[0] != 0 &&
                   clean.cleanImagesId.includes(userId) && 
                   clean.IsCleaned == true;
          });
        } catch (error) {
          console.error('Error fetching clean data:', error);
          await this.fetchCleanWithoutUserFilter();
        } finally {
          this.loading = false;
        }
      },
      async fetchCleanWithoutUserFilter() {
        try {
          const token = this.$store.getters.getToken; 
          const axiosResponse = await axios.get(`${this.ApiUrl}/api/v1/Clean/all`, {
      headers: {
        Authorization: `Bearer ${token}`, 
      },
    });
    
          const data = axiosResponse.data;
          this.clean = data;
        } catch (error) {
          console.error('Error fetching clean data without user filter:', error);
        } finally {
          this.loading = false;
        }
      },
      goToCleanDetails(id) {
        this.$router.push({ name: 'cleandetails', params: { id } });
      },
      addClicked() {
        this.$router.push('/newclean');
      },
    },
  });
  </script>  
  
  <style scoped>
.main-container {
  background-color: #34CF1D;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  min-height: 100vh;
  padding-top: 50px;
}

.content-wrapper {
  width: 100%;
  max-width: 1200px;
  padding: 0 20px; 
}

.clean-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 20px; 
}

.clean-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 10px;
  background-color: #fff;
  border-radius: 10px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  width: 250px;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.clean-item:hover {
  transform: translateY(-10px); 
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.15); 
}

.clean-image-container {
  width: 100%;
  height: 200px;
  overflow: hidden;
  border-radius: 10px;
}

.clean-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.clean-details {
  text-align: center;
  color: #333;
  margin-top: 10px;
}

.clean-name {
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.empty-message {
  text-align: center;
  color: white;
  margin-top: 10px;
  font-size: 20px;
  font-weight: 600;
}

.loading {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  width: 100%;
}

.no-filteredClean-animation {
  text-align: center;
}

@media (max-width: 768px) {
  .clean-list {
    flex-direction: column;
    align-items: center;
  }

  .clean-item {
    width: 100%;
    margin-bottom: 20px;
  }
}
</style>