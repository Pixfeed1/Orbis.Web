<template>
  <div class="settings-page">
    <img :src="appIconPath" alt="App Icon" class="app-icon" @click="profileClicked" />

    <section class="section">
      <h3 class="section-title">ACCOUNTS</h3>
      <div class="card">
        <div class="item" @click="aboutClicked">
          <img src="@/images/about.png" alt="About" />
          <span>{{ ('About') }}</span>
        </div>
        <div class="divider" />
        <div class="item" @click="privacyClicked">
          <img src="@/images/privacy.png" alt="Privacy" />
          <span>{{ ('Privacy') }}</span>
        </div>
        <div class="divider" />
        <div class="item" @click="blockedClicked">
          <img src="@/images/block.png" alt="Blocked" />
          <span>{{ ('Blocked') }}</span>
        </div>
        <div class="divider" />
        <div class="item" @click="helpClicked">
          <img src="@/images/ic_help.png" alt="Help" />
          <span>{{ ('Contact') }}</span>
        </div>
      </div>
    </section>

    <section class="section">
      <h3 class="section-title">PREFERENCES</h3>
      <div class="card">
        <div class="item">
          <img src="@/images/language.png" alt="Language" />
          <select v-model="selectedLanguage" class="language-picker">
            <option disabled value="">{{ ('SelectLanguage') }}</option>
            <option v-for="lang in languages" :key="lang" :value="lang">{{ lang }}</option>
          </select>
        </div>
        <div class="divider" />
        <div class="item">
          <img src="@/images/darkmode.png" alt="Dark Mode" />
          <span>Dark Mode</span>
          <input type="checkbox" v-model="darkMode" class="switch" />
        </div>
        <div class="divider" />
        <div class="item">
          <img src="@/images/notification.png" alt="Notifications" />
          <span>Received Notifications</span>
          <input type="checkbox" v-model="notifications" class="switch" />
        </div>
      </div>
    </section>

    <button class="submit-button subscribe" v-if="!isSubscribed" @click="openPopup">
      {{ ('Subscribe 👑') }}
    </button>
    <button class="submit-button cancel" v-if="isSubscribed" @click="cancelSubscription">
      {{ ('Cancel ❌') }}
    </button>

    <SubscriptionPopup :visible="isPopupVisible" @subscribe="subscribe" @close="closePopup" />
  </div>
</template>

<script>
import { defineComponent } from 'vue';
import appIconPath from '@/images/ic_launcher.png'
import axios from 'axios';
import { mapGetters } from 'vuex';
import SubscriptionPopup from './SubscriptionPopupPage.vue';

export default defineComponent({
  components: {
    SubscriptionPopup,
  },
  data() {
    return {
      ApiUrl: import.meta.env.VITE_APP_API_URL,
      isSubscribed: false,
      appIconPath,
      isPopupVisible: false, 
    };
  },
  languages: [
        'English', 'Россия', 'Français', '中国人', 'عربي', 'Español',
        'हिन्दी', 'Português', 'Deutsch', '日本語'
      ],
  mounted() {
    this.checkSubscriptionStatus();
  },
  computed: {
    ...mapGetters(['getUser']),
  },
  methods: {
    async checkSubscriptionStatus() {
      try {
        const token = this.$store.getters.getToken; 
        const userId = this.getUser.userId;
        const response = await axios.get(`${this.ApiUrl}/api/v1/Users/GetSubscriptionStatus/${userId}`, {
      headers: {
        Authorization: `Bearer ${token}`, 
      },
    });

        if (response.status === 200) {
          this.isSubscribed = response.data;
        } else {
          console.log('Error checking subscription status.');
        }
      } catch (error) {
        console.log(`Error: ${error.message}`);
      }
    },
    openPopup() {
      this.isPopupVisible = true;
    },
    closePopup() {
      this.isPopupVisible = false; 
    },
    async subscribe() {
      try {
        const token = this.$store.getters.getToken; 
        const userId = this.getUser.userId;
        const response = await axios.post(`${this.ApiUrl}/api/v1/Users/Subscribe/${userId}`, {
      headers: {
        Authorization: `Bearer ${token}`, 
      },
    });

        if (response.status === 200) {
          this.closePopup(); 
          const stripeSessionUrl = response.data.stripeSessionUrl;
          window.location.href = stripeSessionUrl; 
        } else {
          alert('Failed to initiate subscription.');
        }
      } catch (error) {
        alert(`Error: ${error.message}`);
      }
    },
    async cancelSubscription() {
      if (confirm('Are you sure you want to cancel your subscription?')) {
        try {
          const token = this.$store.getters.getToken; 
          const userId = this.getUser.userId;
          const response = await axios.post(`${this.ApiUrl}/api/v1/Users/CancelSubscription/${userId}`, {
      headers: {
        Authorization: `Bearer ${token}`, 
      },
    });
    
          if (response.status === 200) {
            alert('Subscription cancelled successfully.');
            this.checkSubscriptionStatus();
          } else {
            alert('Failed to cancel subscription.');
          }
        } catch (error) {
          alert(`Error: ${error.message}`);
        }
      }
    },
    profileClicked() {
      this.$router.push('/profile');
    },
    privacyClicked() {
      this.$router.push('/privacy');
    },
    aboutClicked() {
      this.$router.push('/about');
    },
    helpClicked() {
      this.$router.push('/contact');
    },
    blockedClicked() {
      this.$router.push('/blocked');
    }
  }
});
</script>

<style scoped>
.settings-page {
  padding: 20px;
  max-width: 600px;
  margin: auto;
  font-family: 'Roboto', sans-serif;
  background-color: #F2F7FF;
}

.app-icon {
  width: 70px;
  height: 70px;
  display: block;
  margin: 20px auto;
  cursor: pointer;
}

.section {
  margin-bottom: 30px;
}

.section-title {
  font-size: 14px;
  font-weight: bold;
  color: #9CA3AF;
  margin-bottom: 10px;
}

.card {
  background-color: white;
  border-radius: 15px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  overflow: hidden;
}

.item {
  display: flex;
  align-items: center;
  padding: 15px;
  gap: 15px;
  justify-content: space-between;
  cursor: pointer;
}

.item img:first-child {
  width: 20px;
  height: 20px;
}

.item span {
  flex-grow: 1;
  font-size: 16px;
  color: #333;
}

.chevron {
  width: 20px;
}

.language-picker {
  flex-grow: 1;
  font-size: 16px;
  color: #333;
  padding: 5px;
  border-radius: 8px;
  border: 1px solid #ccc;
}

.switch {
  transform: scale(1.3);
}

.divider {
  height: 1px;
  background-color: #EFEFEF;
}

.submit-button {
  width: 100%;
  padding: 14px;
  font-weight: bold;
  font-size: 16px;
  border: none;
  border-radius: 25px;
  color: white;
  margin-top: 20px;
  transition: all 0.3s ease;
}

.submit-button.subscribe {
  background-color: #FF6A00;
}

.submit-button.cancel {
  background-color: #EF4444;
}

.submit-button:hover {
  transform: scale(1.03);
  opacity: 0.95;
}

@media (max-width: 600px) {
  .item {
    flex-direction: row;
    align-items: center;
  }

  .language-picker {
    width: 100%;
  }
}
</style>
