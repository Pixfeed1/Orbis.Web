<template>
  <div class="talk-details-page">
    <h2 class="title">What subject?</h2>

    <div class="button-group">
      <button 
        v-for="(subject, index) in subjectsGroup1" 
        :key="index"
        :class="{ active: selectedCategory === `${subject.name} ${subject.emoji}` }"
        @click="onButtonClicked(subject)"
      >
        {{ subject.emoji }} {{ subject.name }}
      </button>
    </div>

    <div class="button-group">
      <button 
        v-for="(subject, index) in subjectsGroup2" 
        :key="index"
        :class="{ active: selectedCategory === `${subject.name} ${subject.emoji}` }"
        @click="onButtonClicked(subject)"
      >
        {{ subject.emoji }} {{ subject.name }}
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
      selectedCategory: '',
      languages: [
        'English', 'French', 'Spanish', 'German', 'Chinese', 'Japanese', 
        'Arabic', 'Indian', 'Portuguese', 'Russian',
      ],
      subjectsGroup1: [
        { name: 'Family', emoji: '👨‍👩‍👧‍👦' },
        { name: 'Work', emoji: '💼' },
        { name: 'Accident', emoji: '🚑' },
        { name: 'Disease', emoji: '🦠' },
        { name: 'Death', emoji: '⚰️' }
      ],
      subjectsGroup2: [
        { name: 'Love', emoji: '❤️' },
        { name: 'Friendship', emoji: '🤝' },
        { name: 'Aggression', emoji: '💢' },
        { name: 'Complex', emoji: '🌀' },
        { name: 'Disabled', emoji: '♿' }
      ],
    };
  },
  methods: {
    onButtonClicked(subject) {
      this.selectedCategory = `${subject.name} ${subject.emoji}`;
      console.log(`Button clicked: ${this.selectedCategory}`);
    },
    async onSubmit() {
  if (!this.selectedLanguage || !this.selectedCategory) {
    alert('Please select a language and category');
    return;
  }

  const userId = this.getUser.userId;
  const talk = {
    GroupsId: 2,
    Categories: this.selectedCategory,
    Language: this.selectedLanguage,
    CreatedBy: 'me',
    Start_date: new Date().toISOString(),
    End_date: new Date().toISOString(),
    Frequency: 'me',
    Active: 1,
    UserId: userId,
    Available: true
  };

  try {
    const token = this.$store.getters.getToken;

    const response = await axios.post(`${this.ApiUrl}/api/v1/Talk`, talk, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.status === 200) {
      const result = response.data;
      const chatId = result.id;

      let joined = false;
      let attempts = 0;
      const maxAttempts = 20;

      while (!joined && attempts < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, 3000)); 

        try {
          const talkStatus = await axios.get(`${this.ApiUrl}/api/v1/Talk/${chatId}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });

          const updatedTalk = talkStatus.data;
          if (updatedTalk && updatedTalk.available === false) {
            joined = true;
            break;
          }
        } catch (err) {
          console.error("Error checking talk status:", err);
        }

        attempts++;
      }

      if (joined) {
        this.$router.push({
          name: 'chat',
          params: { id: chatId.toString(), userId: userId }
        });
          
            } else {
              alert('No users have joined yet. Try again later.');
            }
          } else {
            alert('The talk was not added due to an error!');
          }
        } catch (error) {
          console.error('Error creating talk:', error);
          alert('An error occurred while creating the talk.');
        }
    },
  },
});
</script>

<style scoped>
.talk-details-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 30px;
  background: linear-gradient(135deg, #ff5b05, #3498db);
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
