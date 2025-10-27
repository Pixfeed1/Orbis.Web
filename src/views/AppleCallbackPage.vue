<template>
  <div class="callback-container">
    <div class="loading">
      <h2>Connexion avec Apple en cours...</h2>
      <p v-if="errorMessage" class="error">{{ errorMessage }}</p>
    </div>
  </div>
</template>

<script>
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';

export default {
  data() {
    return {
      ApiUrl: import.meta.env.VITE_APP_API_URL,
      errorMessage: '',
    };
  },
  async mounted() {
    await this.handleAppleCallback();
  },
  methods: {
    async handleAppleCallback() {
      const urlParams = new URLSearchParams(window.location.search);
      const code = urlParams.get('code');
      const state = urlParams.get('state');

      if (!code) {
        console.error('No code found in URL');
        this.errorMessage = 'Code d\'autorisation manquant';
        setTimeout(() => this.$router.push('/logout'), 3000);
        return;
      }

      if (state !== 'apple') {
        console.error('Invalid state parameter');
        this.errorMessage = 'Paramètre state invalide';
        setTimeout(() => this.$router.push('/logout'), 3000);
        return;
      }

      try {
        // Exchange authorization code for access token
        const response = await axios.post(`${this.ApiUrl}/AppleSignIn/AccessToken`, { code });

        if (response.status === 200) {
          const idToken = response.data.id_token;
          await this.validateTokenWithBackend(idToken, 'apple');
        } else {
          throw new Error('Failed to get Apple access token');
        }
      } catch (error) {
        console.error('Error during Apple token exchange', error);
        this.errorMessage = 'Erreur lors de l\'échange du code d\'autorisation';
        setTimeout(() => this.$router.push('/logout'), 3000);
      }
    },
    async validateTokenWithBackend(accessToken, provider) {
      try {
        let userData = null;

        if (provider === "apple") {
          const decodedToken = jwtDecode(accessToken);
          userData = {
            id: decodedToken.sub,
            email: decodedToken.email,
            name: decodedToken.name || `${decodedToken.given_name || ''} ${decodedToken.family_name || ''}`.trim() || decodedToken.email.split('@')[0],
            firstName: decodedToken.given_name || '',
            lastName: decodedToken.family_name || '',
            picture: '', // Apple doesn't provide profile pictures
          };
        }

        const formData = new FormData();
        formData.append("email", userData.email);
        formData.append("name", userData.name);
        formData.append("id", userData.id);
        formData.append("firstName", userData.firstName);
        formData.append("lastName", userData.lastName);
        formData.append("picture", userData.picture);

        const response = await axios.post(`${this.ApiUrl}/api/v1/UserAuth/LoginSocial`, formData);

        if (response.status === 200) {
          const { token, refreshToken, user } = response.data;

          const formattedUser = {
            ...user,
            userId: user.Id ?? user.Id,
          };

          this.$store.commit("setToken", { token, refreshToken });
          this.$store.commit("setUser", formattedUser);

          localStorage.setItem("user", JSON.stringify(formattedUser));
          localStorage.removeItem("loginAttempts");
          localStorage.removeItem("blockedUntil");

          // Redirect to home page or previous page
          this.$router.push('/');
        } else {
          throw new Error("Backend validation failed");
        }
      } catch (error) {
        console.error("Error during token validation", error);
        this.errorMessage = 'Erreur lors de la validation du token';
        setTimeout(() => this.$router.push('/logout'), 3000);
      }
    },
  },
};
</script>

<style scoped>
.callback-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background: linear-gradient(to right, #ffbc00, #ff8c00);
}

.loading {
  text-align: center;
  background: white;
  padding: 40px;
  border-radius: 15px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
}

.loading h2 {
  color: #ff8c00;
  margin-bottom: 20px;
}

.error {
  color: #ff4444;
  margin-top: 20px;
  font-weight: bold;
}
</style>
