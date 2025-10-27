<template>
  <div class="dashboard-container">
    <div class="tab-bar">
      <button @click="currentTab = 'personal'">My Statistics</button>
      <button @click="currentTab = 'global'">Global Statistics</button>
    </div>

    <div v-if="currentTab === 'personal'" class="personal-stats">
      <div class="charts-row">
        <div class="chart-item doughnut-container">
          <h3>Action Distribution</h3>
          <Doughnut :data="chartData" :options="chartOptions" />
        </div>

        <div class="chart-item line-container">
          <h3>Time Progression</h3>
          <Line :data="personalLineChartData" :options="lineChartOptions" />
        </div>
      </div>

      <div class="additional-stats">
        <div class="stats-item">
          <h3>Global Average</h3>
          <p>You have completed {{ this.point }} actions, compared to a global average of {{ globalAverage }}.</p>
        </div>

        <div class="stats-item">
          <h3>Progress Badge</h3>
          <p><span :class="badgeClass">{{ currentBadge }}</span></p>
          <div class="progress-bar-container">
            <div 
              class="progress-bar" 
              :style="{ width: progressPercentage + '%', background: progressColor }">
            </div>
            <div class="thresholds">
              <span v-for="threshold in thresholds" :key="threshold" :style="{ left: (threshold / userGoal) * 100 + '%' }">
                {{ threshold }}
              </span>
            </div>
          </div>
        </div>

        <div class="stats-item">
          <h3>Personal Goals</h3>
          <p>Your goal is {{ userGoal }} actions. Current progress: {{ point }}/{{ userGoal }}</p>
          <ProgressBar :value="progressPercentage" />
        </div>
      </div>
    </div>

    <div v-if="currentTab === 'global'" class="global-stats">
      <div class="charts-row">
        <div class="chart-item bar-container">
          <h3>Monthly Participation</h3>
          <Bar :data="globalBarChartData" :options="barChartOptions" />
        </div>

        <div class="chart-item doughnut-container">
          <h3>Distribution by Category</h3>
          <Doughnut :data="globalDoughnutData" :options="chartOptions" />
        </div>
      </div>

      <div class="ranking">
      <h3>Personal Ranking</h3>
      <p>You are ranked <strong>#{{ userRank }}</strong> among {{ totalUsers }} users.</p>
    </div>

    <div class="top-users">
      <h3>Most Active Users</h3>
      <ul>
        <li v-for="(user, index) in topUsers" :key="user.id" class="user-item" :class="['rank-' + index]">
          <div class="user-info">
            <span class="rank-badge">#{{ index + 1 }}</span>
            <img :src="user.profileImage" alt="Profile" class="profile-image" />
            <div class="user-details">
              <strong>{{ user.name }}</strong>
              <span class="points">{{ user.point }} points</span>
            </div>
          </div>
        </li>
      </ul>
    </div>

    </div>
  </div>
</template>

<script>
import { Doughnut, Line, Bar } from "vue-chartjs";
import { defineComponent } from 'vue';
import axios from 'axios';
import { mapGetters } from 'vuex';
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  DoughnutController,
  LineController,
  BarController,
  CategoryScale,
  LinearScale,
  ArcElement,
  LineElement,
  PointElement,
  BarElement,
} from "chart.js";

ChartJS.register(
  Title,
  Tooltip,
  Legend,
  DoughnutController,
  LineController,
  BarController,
  CategoryScale,
  LinearScale,
  ArcElement,
  LineElement,
  PointElement,
  BarElement
);

export default {
  name: "Dashboard",
  components: { Doughnut, Line, Bar },
  computed: {
    ...mapGetters(['getUser']),
    user() {
      return this.getUser;
    },
    progressPercentage() {
          return Math.min((this.point / this.userGoal) * 100, 100);
        },
        progressColor() {
          if (this.progressPercentage < 50) return '#DC5D56'; 
          if (this.progressPercentage < 75) return '#F1CB3B'; 
          return '#0CA224'; 
        },
        currentBadge() {
          const level = this.badgeLevels.find((lvl, index, array) => 
            this.point >= lvl.points && 
            (index === array.length - 1 || this.point < array[index + 1].points)
          );
          return level ? level.name : "Unranked";
        },
        userGoal() {
          const level = this.badgeLevels.find((lvl, index, array) => 
            this.point >= lvl.points && 
            (index === array.length - 1 || this.point < array[index + 1].points)
          );
          return level ? level.goal : 50; 
     },
  },
  async mounted() {
    const userId = this.getUser.userId;
    await this.loadGone(userId);
    await this.loadSOS(userId);
    await this.loadUserRank(userId);
    await this.fetchTalksByUserJoined(userId);
    await this.loadClean(userId);
    await this.loadUser(userId);
    await this.loadTopUsers();
  },
  methods: {
    async loadUser(userId) {
  try {
    const token = this.$store.getters.getToken; 
    const userResponse = await axios.get(`${this.ApiUrl}/api/v1/users/getUser/${userId}`,{
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    
    const user = userResponse.data;
    
    this.name = user.name; 
    this.point = user.point ?? 0;
    this.donate = user.donate || "";
    this.talk = this.talks.length;
    this.joinedActivities = user.joinActivitieId || [];

    const donations = this.donate
      .split(", ")
      .filter(d => d.trim() !== "")
      .map(d => {
        const parts = d.split(" : ");
        return { charityId: parseInt(parts[0]), amount: parseFloat(parts[1]) };
      });

    this.donateCount = donations.length;
    this.activitiesCount = this.joinedActivities.length;

    this.chartData = {
      labels: ["Activities", "Cleanups", "Donations", "Talk", "SOS", "Gone"],
      datasets: [
        {
          data: [this.activitiesCount, this.clean, this.donateCount, this.talk, this.sos, this.gone],
          backgroundColor: ["#fdb213", "#34CF1D", "#DD3CD6", "#fb4f68", "#e73827", "#009ffd"],
        },
      ],
    };
  } catch (error) {
    console.error("Erreur lors du chargement de l'utilisateur:", error);
  }
},
async loadUserRank(userId) {
  try {
    const token = this.$store.getters.getToken;
    const response = await axios.get(`${this.ApiUrl}/api/v1/users/UserRank/${userId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    this.userRank = response.data.rank;
    this.totalUsers = response.data.totalUsers;
  } catch (error) {
    console.error("Erreur lors de la récupération du classement :", error);
  }
},
async loadTopUsers() {
  try {
    const token = this.$store.getters.getToken;
    const response = await axios.get(`${this.ApiUrl}/api/v1/users/TopUsers`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    this.topUsers = response.data;

    for (let user of this.topUsers) {
      user.profileImage = await this.loadProfileImage(user.id);
    }

  } catch (error) {
    console.error("Erreur lors de la récupération des utilisateurs actifs :", error);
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
    console.error("Erreur lors du chargement de l'image de profil :", error);
    return null;
  }
},
async loadClean(userId) {
  try {
    const token = this.$store.getters.getToken;
    const cleanResponse = await axios.get(`${this.ApiUrl}/api/v1/clean/all`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const cleanImages = cleanResponse.data;  

    for (let cleanImage of cleanImages) {
      const cleanImagesId = cleanImage.cleanImagesId;

      if (cleanImagesId.includes(userId)) {
        this.clean += 1;  
      }
    }

  } catch (error) {
    console.error("Erreur lors du chargement des images Clean:", error);
  }
},
async loadSOS(userId) {
  try {
    const token = this.$store.getters.getToken;
    const sosResponse = await axios.get(`${this.ApiUrl}/api/v1/sos/all`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const sosFinded = sosResponse.data;  

    for (let sos of sosFinded) {
      const sosJoined = sos.joined;

      if (sosJoined.includes(userId)) {
        this.sos += 1;  
      }
    }

  } catch (error) {
    console.error("Erreur lors du chargement des images Clean:", error);
  }
},
async loadGone(userId) {
  try {
    const token = this.$store.getters.getToken;
    const goneResponse = await axios.get(`${this.ApiUrl}/api/v1/gone/all`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const goneFinded = goneResponse.data;  

    for (let gone of goneFinded) {
      const goneJoined = gone.joined;

      if (goneJoined.includes(userId)) {
        this.gone += 1;  
      }
    }

  } catch (error) {
    console.error("Erreur lors du chargement des images Clean:", error);
  }
},
async fetchTalksByUserJoined(userId) {
      if (!userId) return;

      try {
        const token = this.$store.getters.getToken; 
        const response = await axios.get(`${this.ApiUrl}/api/v1/Talk/GetTalksByJoinedUser/${userId}`,{
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
        this.talks = response.data;
      } catch (error) {
        console.error("Erreur lors de la récupération des talks :", error);
      }
    },
    },
  data() {
    return {
      ApiUrl: import.meta.env.VITE_APP_API_URL,
      name: '',
      point: 0,
      talks: [], 
      userRank: 0,
      clean: 0,
      sos: 0,
      gone: 0,
      currentTab: "personal",
      badgeLevels: [
        { name: "Beginner", points: 0, goal: 50 },
        { name: "Intermediate", points: 50, goal: 100 },
        { name: "Advanced", points: 100, goal: 200 },
        { name: "Expert", points: 200, goal: 500 },
        { name: "Master", points: 500, goal: 1000 },
      ],
      userRank: 0,
      totalUsers: 0,
      defaultProfileImage: "default-profile.png",
      topUsers: [],
      chartData: {
        labels: ["Activities", "Cleanups", "Donations", "Talk", "SOS", "Gone"],
        datasets: [
          {
            data: [50, 30, 10, 8, 10, 5],
            backgroundColor: ["#fdb213", "#34CF1D", "#DD3CD6", "#fb4f68", "#e73827", "#009ffd"],
          },
        ],
      },
      chartOptions: {
        responsive: true,
        plugins: {
          legend: {
            position: "bottom",
          },
        },
      },
      personalLineChartData: {
        labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
        datasets: [
          {
            label: "Action Progress",
            data: [5, 10, 20, 30, 40, 50],
            borderColor: "#0D95F8",
            backgroundColor: "rgba(13, 149, 248, 0.2)",
            fill: true,
          },
        ],
      },
      lineChartOptions: {
        responsive: true,
        scales: {
          x: { grid: { display: false } },
          y: { grid: { drawBorder: false } },
        },
      },
      globalBarChartData: {
        labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
        datasets: [
          {
            label: "Total Participants",
            data: [450, 500, 550, 600, 700, 800],
            backgroundColor: "#0D95F8",
          },
        ],
      },
      globalDoughnutData: {
        labels: ["Activities", "Cleanups", "Donations", "Talk", "SOS", "Gone"],
        datasets: [
          {
            data: [50, 30, 10, 8, 10, 5],
            backgroundColor: ["#fdb213", "#34CF1D", "#DD3CD6", "#fb4f68", "#e73827", "#009ffd"],
          },
        ],
      },
    };
  },
};
</script>

<style scoped>
.dashboard-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  font-family: Arial, sans-serif;
}

.charts-row {
  display: flex;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.chart-item {
  width: 100%;
  max-width: 450px;
  text-align: center;
}

.doughnut-container,
.bar-container,
.line-container {
  max-width: 350px;
  margin: 0 auto;
}

.tab-bar {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-bottom: 20px;
}

.tab-bar button {
  padding: 12px 24px;
  background-color: #0D95F8;
  border: none;
  color: white;
  border-radius: 5px;
  cursor: pointer;
}

.tab-bar button:hover {
  background-color: #0A74DA;
}

.additional-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  justify-content: center;
  margin-top: 30px;
}

.stats-item {
  background: #f9f9f9;
  border-radius: 8px;
  padding: 20px;
  text-align: center;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  flex: 1 1 30%;
  min-width: 250px;
}

.ranking {
  text-align: center;
  background: #f3f3f3;
  padding: 15px;
  border-radius: 10px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.top-users {
  text-align: center;
  margin-top: 20px;
}

.top-users ul {
  list-style: none;
  padding: 0;
}

.user-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: white;
  padding: 12px;
  margin: 8px 0;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s;
}

.user-item:hover {
  transform: scale(1.05);
}

.user-info {
  display: flex;
  align-items: center;
  gap: 15px;
}

.profile-image {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid #ddd;
}

.rank-badge {
  font-size: 1.2rem;
  font-weight: bold;
  padding: 5px 10px;
  border-radius: 15px;
}

.rank-0 .rank-badge { background: gold; color: black; }
.rank-1 .rank-badge { background: silver; color: black; }
.rank-2 .rank-badge { background: #cd7f32; color: white; }

.user-details {
  display: flex;
  flex-direction: column;
}

.points {
  font-size: 0.9rem;
  color: #555;
}

.gold {
  color: gold;
}

.silver {
  color: silver;
}

.bronze {
  color: #cd7f32;
}

.badge-pro {
  color: #0D95F8;
  font-weight: bold;
  font-size: 1.3rem;
}

.ProgressBar {
  position: relative;
  height: 25px;
  background: #e6e6e6;
  border-radius: 10px;
  overflow: hidden;
}

.ProgressBar > div {
  height: 100%;
  background: linear-gradient(to right, #0CA224, #0D95F8);
  transition: width 0.4s ease-in-out;
}

.progress-bar-container {
  position: relative;
  height: 25px;
  background: #e6e6e6;
  border-radius: 10px;
  overflow: hidden;
  margin-top: 10px;
}

.progress-bar {
  height: 100%;
  transition: width 0.4s ease-in-out;
}

.thresholds {
  position: absolute;
  top: -30px;
  width: 100%;
  height: 25px;
  display: flex;
  justify-content: space-between;
}

.thresholds span {
  position: absolute;
  transform: translateX(-50%);
  font-size: 1rem;
  background: #fff;
  padding: 3px 7px;
  border: 1px solid #ddd;
  border-radius: 5px;
}

</style>
