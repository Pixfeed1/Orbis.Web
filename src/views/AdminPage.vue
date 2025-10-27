<template>
  <div class="dashboard">
    <div class="sidebar">
      <div class="sidebar-header">
        <h2>Admin</h2>
      </div>
      <router-link to="/admin/users" class="sidebar-item">Users</router-link>
      <router-link to="/admin/addadmin" class="sidebar-item">Admin</router-link>
      <router-link to="/admin/checkcleaned" class="sidebar-item">Cleaned</router-link>
      <router-link to="/admin/recoverdonation" class="sidebar-item">Donation</router-link>
      <router-link to="/admin/sosadmin" class="sidebar-item">SOS</router-link>
      <router-link to="/admin/goneadmin" class="sidebar-item">Gone</router-link>
      <router-link to="/admin/adminverification" class="sidebar-item">Verification</router-link>
      <router-link to="/admin/help" class="sidebar-item">Client</router-link>
    </div>

    <div class="content">
      <div class="header">
        <h2>Dashboard</h2>
        <p>Welcome to the Admin Panel</p>
      </div>
      <div class="stats">
        <div class="card">
          <h3>Number of Users</h3>
          <p>{{ userCount }}</p>
        </div>
        <div class="card">
          <h3>Number of Activities</h3>
          <p>{{ activitiesCount }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'AdminDashboard',
  data() {
    return {
      ApiUrl: import.meta.env.VITE_APP_API_URL,
      userCount: 0,
      activitiesCount: 0,
    };
  },
  mounted() {
    this.fetchUserCount();
    this.fetchActivitiesCount();
  },
  methods: {
    async fetchUserCount() {
      try {
        const token = this.$store.getters.getToken; 
        const response = await fetch(`${this.ApiUrl}/api/v1/Users/all`, {
        headers: {
          Authorization: `Bearer ${token}`, 
        },
      });
      
        if (!response.ok) {
          throw new Error(`Failed to fetch users, status: ${response.status}`);
        }
        const data = await response.json();
        this.userCount = data.length;
      } catch (error) {
        console.error('Error fetching user count:', error);
      }
    },
    async fetchActivitiesCount() {
      try {
        const token = this.$store.getters.getToken; 
        const response = await fetch(`${this.ApiUrl}/api/v1/Activities/all`, {
        headers: {
          Authorization: `Bearer ${token}`, 
        },
      });

        if (!response.ok) {
          throw new Error(`Failed to fetch activities, status: ${response.status}`);
        }
        const data = await response.json();
        this.activitiesCount = data.length;
      } catch (error) {
        console.error('Error fetching theorie count:', error);
      }
    },
  },
};
</script>

<style scoped>
.dashboard {
  display: flex;
  flex-direction: row;
  min-height: 100vh;
  background-color: #f4f6f9;
}

.sidebar {
  width: 240px;
  background-color: #ff7f50;
  color: #ecf0f1;
  padding-top: 20px;
  box-shadow: 2px 0px 10px rgba(0, 0, 0, 0.1);
}

.sidebar-header {
  text-align: center;
  padding-bottom: 20px;
}

.sidebar-header h2 {
  color: #ecf0f1;
  font-size: 24px;
}

.sidebar-item {
  display: block;
  padding: 15px;
  color: #ecf0f1;
  text-decoration: none;
  font-size: 18px;
  transition: background-color 0.3s ease;
}

.sidebar-item:hover {
  background-color: #34495e;
}

.content {
  flex-grow: 1;
  padding: 30px;
}

.header {
  text-align: center;
  margin-bottom: 30px;
}

.header h2 {
  font-size: 28px;
  color: #2c3e50;
}

.header p {
  font-size: 18px;
  color: #7f8c8d;
}

.stats {
  display: flex;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap; 
}

.card {
  background-color: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  text-align: center;
  flex: 1 1 calc(50% - 20px); 
  max-width: 48%;
}

.card h3 {
  color: #2c3e50;
  font-size: 22px;
}

.card p {
  font-size: 24px;
  color: #27ae60;
  font-weight: bold;
}

@media (max-width: 768px) {
  .dashboard {
    flex-direction: column;
  }

  .sidebar {
    width: 100%;
    box-shadow: none;
    text-align: center;
  }

  .sidebar-item {
    font-size: 16px;
    padding: 10px;
  }

  .content {
    padding: 20px;
  }

  .stats {
    flex-direction: column;
    gap: 15px;
  }

  .card {
    width: 100%;
    max-width: none;
  }
}

</style>
