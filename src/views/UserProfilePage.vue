<template>
  <div class="profile-page">
    <div class="profile-header">
        <img :src="imageProfileUrl" alt="Image de profil" class="profile-image" />
      <h2>{{ username }}</h2>
    </div>

    <div class="content-buttons">
      <button @click="displaySection('activities')">activities</button>
      <button @click="displaySection('clean')">clean</button>
      <button @click="displaySection('charities')">charities</button>
    </div>

    <div v-if="isBusy" class="loading">
      <p>Loading...</p>
    </div>

    <div v-if="selectedSection === 'activities'">
      <ul>
        <li v-for="activities in activitiesList" :key="activities.id">{{ activities.name }}</li>
      </ul>
    </div>
    <div v-if="selectedSection === 'clean'">
      <ul>
        <li v-for="clean in cleanList" :key="clean.id">{{ clean.name }}</li>
      </ul>
    </div>
    <div v-if="selectedSection === 'charities'">
      <ul>
        <li v-for="charitie in charitiesList" :key="charitie.id">{{ charitie.name }} Currency :  {{ charitie.currency/100 }} Transferred : {{ charitie.Transferred/100 }}$
        <button @click="transferFunds(charitie.id)">Transfer Funds</button> 
      </li>
      </ul>
    </div>

  </div>
</template>

<script>
import { mapGetters } from 'vuex';
import axios from 'axios';

export default {
  props: ['userId'],
  data() {
    return {
      ApiUrl: import.meta.env.VITE_APP_API_URL,
      username: '',
      profileImageSource: '',
      isBusy: false,
      selectedSection: 'activities', 
      activitiesList: [],
      cleanList: [],
      charitiesList: [],
      loginId: this.$route.params.id,
      imageProfileUrl: '',
    };
  },
  async mounted() {
    const id = this.loginId;
    this.isBusy = true;
    this.imageProfileUrl = await this.loadProfileImage(id);
    await Promise.all([
      this.fetchUseractivities(id),
      this.fetchUsercharities(id),
      this.fetchUserclean(id),
    ]);
    this.isBusy = false;
  },
  computed: {
    ...mapGetters(['getUser']),
  },
  methods: {
    async transferFunds(charityId) {
    try {
      this.isBusy = true;
      
        const token = this.$store.getters.getToken; 
        const response = await axios.post(
          `${this.ApiUrl}/api/v1/charities/TransferFunds/${charityId}`,
          null, 
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
      
      if (response.status === 200) {
        alert("Funds transferred successfully.");
      } else {
        alert("Failed to transfer funds.");
      }
    } catch (error) {
      console.error("Error transferring funds:", error);
      alert("An error occurred while transferring funds.");
    } finally {
      this.isBusy = false;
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
    async fetchUsercharities(userId) {
      try {
        const token = this.$store.getters.getToken; 
        const response = await fetch(`${this.ApiUrl}/api/v1/charities/GetAllcharitiesByUserId/${userId}`, {
      headers: {
        Authorization: `Bearer ${token}`, 
      },
    });

        if (!response.ok) {
          throw new Error(`Failed to fetch user charities, status: ${response.status}`);
        }
        this.charitiesList = await response.json();
      } catch (error) {
        console.error('Error fetching user charities:', error);
      }
    },
    async fetchUseractivities(userId) {
      try {
        const token = this.$store.getters.getToken; 
        const response = await fetch(`${this.ApiUrl}/api/v1/activities/all`, {
      headers: {
        Authorization: `Bearer ${token}`, 
      },
    });

        if (!response.ok) {
          throw new Error(`Failed to fetch user activities, status: ${response.status}`);
        }
        const data = await response.json();
        this.activitiesList = data.filter(activities => activities.UserId === userId);
      } catch (error) {
        console.error('Error fetching user activities:', error);
      }
    },
    async fetchUserclean(userId) {
      try {
        const token = this.$store.getters.getToken; 
        const response = await fetch(`${this.ApiUrl}/api/v1/clean/all`, {
      headers: {
        Authorization: `Bearer ${token}`, 
      },
    });

        if (!response.ok) {
          throw new Error(`Failed to fetch user clean, status: ${response.status}`);
        }
        const data = await response.json();
        this.cleanList = data.filter(clean => clean.UserId === userId);
      } catch (error) {
        console.error('Error fetching user clean:', error);
      }
    },
    displaySection(section) {
      this.selectedSection = section;
    }
  },
};
</script>

<style scoped>
.profile-page {
  padding: 20px;
  text-align: center;
}
.profile-image img {
  border-radius: 50%;
  width: 90px;
  height: 90px;
  object-fit: cover;
}
.content-buttons button {
  margin: 5px;
}
.loading {
  text-align: center;
  color: #404040;
}
.profile-image {
  height: 100px;
  width: 100px;
  margin: 15px;
  border-radius: 50%; 
  object-fit: cover;
}
</style>
