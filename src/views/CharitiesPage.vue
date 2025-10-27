<template>
  <div class="content-container">
    <div class="search-filter-section">
      <input v-model="searchText" @input="filteredCharities" type="text" placeholder="Search" class="search-bar" />

      <select v-model="selectedCategoryId" @change="filterByCategory" class="category-picker">
        <option value="">Categories</option>
        <option v-for="category in categories" :key="category.id" :value="category.id">{{ category.name }}</option>
      </select>
      
      <button class="add-activity-btn" @click="addClicked">
        <img :src="newCharitie" alt="Add Icon" />
      </button>
    </div>

    <div v-if="loading" class="loading">
      <Vue3Lottie :animationData="animationData" :width="200" :height="200" />
    </div>

    <div v-if="!loading" class="section popular-section">
      <h2>Popular</h2>
      <div class="item-list">
        <div v-for="item in filteredCharities" :key="item.id" class="item-card" @click="goToCharityDetails(item.id)">
          <div v-if="item.images.blob" class="charity-image-container">
            <img :src="`data:image/jpeg;base64,${item.images.blob}`" alt="Charity Image" class="charity-image" />
          </div>
          <p class="charity-name">{{ item.name }}</p>
          <div class="charity-goal">
            <span>{{ getGoalText(item) }}</span>
            <div class="progress-bar-container">
              <div class="progress-bar" :style="getProgressBarStyle(item)"></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="!loading" class="section recent-section">
      <h2>Recent</h2>
      <div class="item-list">
        <div v-for="item in filteredCharities" :key="item.id" class="item-card" @click="goToCharityDetails(item.id)">
          <div v-if="item.images.blob" class="charity-image-container">
            <img :src="`data:image/jpeg;base64,${item.images.blob}`" alt="Charity Image" class="charity-image" />
          </div>
          <p class="charity-name">{{ item.name }}</p>
          <div class="charity-goal">
            <span>{{ getGoalText(item) }}</span>
            <div class="progress-bar-container">
              <div class="progress-bar" :style="getProgressBarStyle(item)"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex';
import { defineComponent } from 'vue';
import { Vue3Lottie } from 'vue3-lottie';
import animationData from '@/assets/animations/loading.json';
import SearchBar from '@/components/SearchBar.vue';
import axios from 'axios';
import newCharitie from '@/images/ic_add.png';

export default defineComponent({
  components: {
    Vue3Lottie,
    SearchBar,
  },
  data() {
    return {
      ApiUrl: import.meta.env.VITE_APP_API_URL,
      animationData,
      charities: [],
      loading: true,
      newCharitie,
      selectedCategoryId: '',
      popularItems: [],
      recentItems: [],
      categories: [
        { id: 2, name: 'Poverty' },
        { id: 7, name: 'Ecology' },
        { id: 8, name: 'Health' },
        { id: 9, name: 'Animals' },
        { id: 10, name: 'Food' },
      ],
      searchText: '',
    };
  },
  computed: {
    ...mapGetters(['getUser']),
    filteredCharities() {
      let filtered = this.charities;

      if (this.selectedCategoryId) {
        filtered = filtered.filter(charity => charity.categoryId === this.selectedCategoryId);
      }
      if (this.searchText.trim()) {
        const searchTextLower = this.searchText.toLowerCase();
        filtered = filtered.filter(charity =>
          charity.name.toLowerCase().includes(searchTextLower)
        );
      }

      return filtered;
    },
  },
  mounted() {
    this.fetchCharities();
  },
  methods: {
    async fetchCharities() {
      try {
        const token = this.$store.getters.getToken;
        const userId = this.getUser?.userId;
        let response = null;
        
        if (userId) {
      response = await fetch(`${this.ApiUrl}/api/v1/charities/all/${userId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
    } else {
      response = await fetch(`${this.ApiUrl}/api/v1/charities/all`, {
      });
    }
        if (!response.ok) {
          throw new Error(`Network response was not ok, status: ${response.status}`);
        }

        const data = await response.json();
        this.charities = data;
        this.filteredCharities = [...data]; 
        this.popularItems = [...data]; 
        this.recentItems = [...data]; 

      } catch (error) {
        console.error('Error fetching charities:', error);
      } finally {
        this.loading = false;
      }
    },
    getGoalText(charity) {
      const currencyDisplay = (charity.currency / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' });
      return `Raised ${currencyDisplay} of ${charity.goal}`;
    },
    getProgressBarStyle(charity) {
      const goalProgress = charity.goal > 0 ? (charity.currency / 100) / charity.goal : 0;
      const color = goalProgress >= 1 ? '#00FF00' : goalProgress > 0.5 ? '#FFFF00' : '#FF0000';
      return {
        width: `${Math.min(goalProgress * 100, 100)}%`,
        backgroundColor: color,
        height: '10px',
      };
    },
    goToCharityDetails(id) {
      this.$router.push({ name: 'donationdetails', params: { id } });
    },
    addClicked() {
      this.$router.push('/newdonation');
    },
    filterByCategory() {
      this.fetchCharities();
    },
    onSearch(searchText) {
      this.searchText = searchText;
    },
  },
});
</script>

<style scoped>
.content-container {
  background-color: #DD3CD6;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 30px;
  overflow-y: auto;
}

.search-filter-section {
  display: flex;
  gap: 20px;
  justify-content: space-between;
  align-items: center;
  background-color: #F2A8E3;
  padding: 15px;
  border-radius: 10px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.search-bar {
  flex: 1;
  padding: 10px;
  font-size: 16px;
  color: #333;
  border: 1px solid #ddd;
  border-radius: 5px;
}

.add-activity-btn {
  background-color: #DD3CD6;
  border: none;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.add-activity-btn img {
  width: 24px;
  height: 24px;
}

.category-picker {
  color: #333;
  padding: 10px;
  border-radius: 5px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.loading {
  text-align: center;
  margin-top: 20px;
}

.section {
  padding: 20px;
  background-color: #F2A8E3;
  border-radius: 10px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.section h2 {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin-bottom: 20px;
}

.item-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.item-card {
  background-color: #DD3CD6;
  padding: 15px;
  border-radius: 10px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
  color: #fff;
}

.item-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.charity-image-container {
  margin-bottom: 15px;
}

.charity-image {
  width: 100%;
  height: 200px;
  object-fit: cover;
  border-radius: 10px;
}

.charity-name {
  font-size: 18px;
  font-weight: bold;
  color: #fff;
  margin-bottom: 5px;
}

.charity-goal {
  font-size: 14px;
  color: #fff;
}

.progress-bar-container {
  background-color: #fff;
  border-radius: 5px;
  height: 10px;
  width: 100%;
  margin-top: 10px;
}

.progress-bar {
  height: 100%;
  background-color: #34CF1D;
  border-radius: 5px;
}

@media (max-width: 600px) {
  .search-filter-section {
    flex-direction: column;
    align-items: stretch;
  }

  .add-activity-btn {
    order: -1; 
    align-self: center;
    width: 60px;
    height: 60px;
    margin-bottom: 10px; 
  }

  .category-picker {
    width: 100%;
  }
}
</style>