<template>
  <div class="help-details-page">
    <h2 class="title">What subject?</h2>

    <div class="button-group">
      <button 
        v-for="category in categories.slice(0, 5)" 
        :key="category.name"
        @click="onButtonClicked(category)"
        :style="{ 
          backgroundColor: selectedCategory === category ? '#ff5b05' : '#FFFFFF',
          color: selectedCategory === category ? '#ffffff' : '#3498db'  
        }"
      >
        {{ category.emoji }} {{ category.name }}
      </button>
    </div>

    <div class="button-group">
      <button 
        v-for="category in categories.slice(5)" 
        :key="category.name"
        @click="onButtonClicked(category)"
        :style="{ 
          backgroundColor: selectedCategory === category ? '#ff5b05' : '#FFFFFF',
          color: selectedCategory === category ? '#ffffff' : '#3498db'  
        }"
      >
        {{ category.emoji }} {{ category.name }}
      </button>
    </div>

    <select v-model="selectedLanguage" class="language-picker">
      <option disabled value="">Select a language</option>
      <option v-for="language in languages" :key="language" :value="language">
        {{ language }}
      </option>
    </select>

    <div @click="onSubmit" class="lottie-wrapper">
      <Vue3Lottie
        :animationData="animationData"
        ref="call"
        :isAnimationEnabled="false"
        horizontalOptions="center"
        class="small-animation"
      />
    </div>

  </div>
</template>

<script>
import { defineComponent } from 'vue';
import animationData from "@/assets/animations/Call.json";
import { Vue3Lottie } from 'vue3-lottie';
import axios from 'axios';
import { mapGetters } from 'vuex';

export default defineComponent({
  components: {
    Vue3Lottie,
  },
  computed: {
      ...mapGetters(['getUser']),
  },
  data() {
    return {
      ApiUrl: import.meta.env.VITE_APP_API_URL,
      animationData,
      selectedLanguage: '',
      selectedCategory: null, 
      categories: [
        { name: 'Family', emoji: '👨‍👩‍👧‍👦' },
        { name: 'Work', emoji: '💼' },
        { name: 'Accident', emoji: '🚑' },
        { name: 'Disease', emoji: '🦠' },
        { name: 'Death', emoji: '⚰️' },
        { name: 'Love', emoji: '❤️' },
        { name: 'Friendship', emoji: '🤝' },
        { name: 'Aggression', emoji: '💢' },
        { name: 'Complex', emoji: '🌀' },
        { name: 'Disabled', emoji: '♿' }
      ],
      languages: [
        'English',
        'French',
        'Spanish',
        'German',
        'Chinese',
        'Japanese',
        'Arabic',
        'Indian',
        'Portuguese',
        'Russian',
      ],
    };
  },
  methods: {
    onButtonClicked(category) {
      this.selectedCategory = this.selectedCategory === category ? null : category;
    },
    async onSubmit() {
    if (!this.selectedLanguage || !this.selectedCategory) {
      alert("Please select a language and category");
      return;
    }

    try {
      const token = this.$store.getters.getToken;
      const response = await axios.get(`${this.ApiUrl}/api/v1/Talk/all`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 200 && response.data) {
        const talks = response.data;
        const matchingTalk = talks.find(talk => 
          talk.language === this.selectedLanguage &&
          talk.categories === `${this.selectedCategory.name} ${this.selectedCategory.emoji}` &&
          talk.available === true
        );

        const userId = this.getUser.userId;

        if (matchingTalk) {
          await axios.put(`${this.ApiUrl}/api/v1/Talk/SetAvailableFalse/${matchingTalk.id}/${userId}`, {}, {
            headers: {
              Authorization: `Bearer ${token}`
            }
          });

          this.$router.push({ 
            name: 'chat', 
            params: { 
              id: matchingTalk.id,
              userId: userId
            }
          });
        } else {
          alert("No matching talk found.");
        }
      }
    } catch (error) {
      console.error(`Error: ${error.message}`);
    }
  },
  },
});
</script>


<style scoped>
.help-details-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 30px;
  background: linear-gradient(135deg, #3498db, #ff5b05);
  border-radius: 20px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
  min-height: 100vh;
}

.title {
  font-size: 28px;
  font-weight: bold;
  margin-bottom: 40px;
  text-align: center;
  color: #fff;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
}

.button-group {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  margin-bottom: 30px;
  justify-content: center;
}

button {
  padding: 15px 25px;
  border: 2px solid #fff;
  background-color: transparent;
  color: #fff;
  cursor: pointer;
  border-radius: 12px;
  font-size: 16px;
  transition: all 0.3s ease;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

button:hover {
  background-color: #fff;
  color: #3498db;
  transform: translateY(-3px);
}

button.active {
  background-color: #ff5b05; 
  color: #fff;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
}

.language-picker {
  margin-bottom: 30px;
  padding: 12px;
  font-size: 16px;
  border-radius: 10px;
  border: 2px solid #fff;
  background-color: rgba(255, 255, 255, 0.9);
}

.small-animation {
  width: 220px;
  height: 220px;
  margin-bottom: 40px;
}

.lottie-wrapper {
  cursor: pointer; 
  display: flex;
  justify-content: center; 
  align-items: center; 
  margin-bottom: 40px; 
}

@media (max-width: 768px) {
  .talk-details-page {
    padding: 20px;
  }

  .title {
    font-size: 24px;
  }

  .button-group {
    justify-content: center;
  }

  button {
    font-size: 14px;
    padding: 12px 20px;
  }

  .small-animation {
    width: 180px;
    height: 180px;
  }
}
</style>
