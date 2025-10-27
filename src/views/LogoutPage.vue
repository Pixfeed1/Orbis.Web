<template> 
  <div class="login-container">
    <div class="form-and-image-container">
      <div class="form-container">
        <Vue3Lottie :animationData="animationData" class="lottie" />
        <h2 class="title">Welcome Back</h2>

        <input v-model="email" placeholder="Email" class="input-field" type="email" required />
        <input v-model="password" placeholder="Password" type="password" class="input-field" required />

        <button class="primary-button" @click="login">Login</button>

        <div class="password-reset">
          <label @click="forgotPassword" class="forget-label">Forgot password?</label>
        </div>

        <div class="register-section">
          <label @click="signIn" class="action-label">New user? Register now</label>
        </div>

        <div v-if="showVerificationCodeInput" class="verification-section">
          <input v-model="verificationCode" placeholder="Enter Verification Code" class="input-field" required />
          <button class="primary-button" @click="validateVerificationCode">Verify Code</button>
        </div>

        <div v-if="showNewPasswordInput" class="new-password-section">
          <input v-model="newPassword" placeholder="Enter New Password" type="password" class="input-field" required />
          <button class="primary-button" @click="changePassword">Change Password</button>
        </div>

        <div class="separator-grid">
          <div class="separator-line"></div>
          <label class="separator-label">Use Another Method</label>
          <div class="separator-line"></div>
        </div>

        <div class="social-login-icons">
          <img @click="googleClicked" src="/src/images/google.png" alt="Google" class="social-icon" />
          <img @click="appleClicked" src="/src/images/apple_logo.png" alt="Apple" class="social-icon" />
          <img @click="microsoftClicked" src="/src/images/microsoft.png" alt="Microsoft" class="social-icon" />
        </div>
      </div>

      <div class="image-container">
        <img src="@/images/logout.jpg" alt="Illustration" class="side-image" />
      </div>
    </div>
  </div>
</template>

<script>
import { defineComponent } from 'vue';
import { Vue3Lottie } from 'vue3-lottie'
import animationData from "@/assets/animations/OrbisWorld.json";
import { PublicClientApplication } from "@azure/msal-browser";
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';
import { mapGetters } from 'vuex'; 

export default defineComponent({
  components: {
    Vue3Lottie,
  },
  data() {
    return {
      ApiUrl: import.meta.env.VITE_APP_API_URL,
      animationData,
      email: '',
      password: '',
      msalInstance: null,
      msalReady: false,
      user: {
        name: '',
        email: '',
      },
      verificationCode: '',
      newPassword: '',
      showVerificationCodeInput: false,
      showNewPasswordInput: false,
    };
  },
  mounted() {
    this.initializeMsal();
    const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.has('code') && urlParams.has('state') && urlParams.get('state') === 'google') {
    this.handleGoogleCallback();
    }
  },
   computed: {
      ...mapGetters(['getUser']),
    },
  methods: {
    async forgotPassword() {
      try {
        if (!this.email || !this.email.includes('@')) {
          alert('Please enter a valid email');
          return;
        }

        const response = await fetch(`${this.ApiUrl}/api/v1/users/SendVerificationCodeEmail`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            RecipientEmail: this.email,
            UserName: this.email,
            Body: Math.floor(100000 + Math.random() * 900000).toString() 
          }),
        });

        if (response.ok) {
          alert('Verification code sent to your email!');
          this.showVerificationCodeInput = true;
        } else {
          alert('Failed to send verification code');
        }
      } catch (error) {
        console.error('Error during password recovery', error);
      }
    },
    async validateVerificationCode() {
      try {
        const response = await fetch(`${this.ApiUrl}/api/v1/users/ValidateVerificationCode`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            enteredCode: this.verificationCode,
            verificationCode: this.verificationCode,
            phoneNumber: "+33544455"
          }),
        });

        if (response.ok) {
          alert('Verification successful!');
          this.showNewPasswordInput = true;
        } else {
          alert('Invalid verification code');
        }
      } catch (error) {
        console.error('Error validating code', error);
      }
    },
    async changePassword() {
      try {
        if (!this.newPassword || this.newPassword.length < 5) {
          alert('Password must be at least 5 characters');
          return;
        }

        const response = await fetch(`${this.ApiUrl}/api/v1/users/ChangePassword`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: this.email,
            newPassword: this.newPassword,
          }),
        });

        if (response.ok) {
          alert('Password changed successfully!');
          this.$router.push('/login');
        } else {
          alert('Failed to change password');
        }
      } catch (error) {
        console.error('Error changing password', error);
      }
    },
    async initializeMsal() {
      try {
        this.msalInstance = new PublicClientApplication({
          auth: {
            clientId: "28e03311-04a7-4497-b7e3-9b8d0dab6b26",
            authority: "https://login.microsoftonline.com/9188040d-6c67-4c5b-b112-36a304b66dad/v2.0",
            redirectUri: "http://localhost:5173",
          },
        });
        await this.msalInstance.initialize();
        this.msalReady = true;
      } catch (error) {
        console.error("MSAL initialization failed", error);
      }
    },
    async microsoftClicked() {
  if (!this.msalReady) {
    console.error("MSAL instance is not ready");
    return;
  }
  try {
    const loginResponse = await this.msalInstance.loginPopup({
      scopes: ["openid", "profile", "User.Read"],
    });

    this.msalInstance.setActiveAccount(loginResponse.account);

    const tokenResponse = await this.msalInstance.acquireTokenSilent({
      scopes: ["User.Read"],
      account: loginResponse.account 
    });

    await this.validateTokenWithBackend(tokenResponse.accessToken, "microsoft");
  } catch (error) {
    console.error("Login failed", error);
  }
},
async googleClicked() {
      try {
        const response = await axios.get(`${this.ApiUrl}/GoogleSignIn/GoogleLogin`);
        
        if (response.status === 200) {
          const googleLoginUrl = response.data;
          window.location.href = googleLoginUrl; 
        } else {
          console.error('Failed to get Google login URL', response.statusText);
        }
      } catch (error) {
        console.error('Error during Google login', error);
      }
    },
  async handleGoogleCallback() {
  const urlParams = new URLSearchParams(window.location.search);
  const code = urlParams.get('code');
  if (!code) {
    console.error('No code found in URL');
    return;
  }

  try {
    const response = await axios.post(`${this.ApiUrl}/GoogleSignIn/AccessToken`, {
      code: code,
    });

    if (response.status === 200) {
      const tokenData = response.data;
     await this.validateTokenWithBackend(tokenData.access_token, "google");
    } else {
      console.error('Failed to get Google access token', response.statusText);
    }
  } catch (error) {
    console.error('Error during Google token exchange', error);
  }
},
async validateTokenWithBackend(accessToken, provider) {
  try {
    let userData = null;

    if (provider === "microsoft") {
      const graphResponse = await axios.get("https://graph.microsoft.com/v1.0/me", {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      // Try to get profile photo from Microsoft Graph
      let photoUrl = '';
      try {
        const photoResponse = await axios.get("https://graph.microsoft.com/v1.0/me/photo/$value", {
          headers: { Authorization: `Bearer ${accessToken}` },
          responseType: 'blob'
        });
        photoUrl = URL.createObjectURL(photoResponse.data);
      } catch (photoError) {
        console.log('No profile photo available for Microsoft user');
      }

      userData = {
        id: graphResponse.data.id,
        email: graphResponse.data.mail || graphResponse.data.userPrincipalName,
        name: graphResponse.data.displayName,
        firstName: graphResponse.data.givenName || '',
        lastName: graphResponse.data.surname || '',
        picture: photoUrl,
      };
    }
    else if (provider === "google") {
      const googleResponse = await axios.get("https://www.googleapis.com/oauth2/v2/userinfo", {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      userData = {
        id: googleResponse.data.id,
        email: googleResponse.data.email,
        name: googleResponse.data.name,
        firstName: googleResponse.data.given_name || '',
        lastName: googleResponse.data.family_name || '',
        picture: googleResponse.data.picture || '',
      };
    }
    else if (provider === "apple") {
      const decodedToken = jwtDecode(accessToken);
      userData = {
        id: decodedToken.sub,
        email: decodedToken.email,
        name: decodedToken.name || `${decodedToken.given_name || ''} ${decodedToken.family_name || ''}`.trim() || decodedToken.email.split('@')[0],
        firstName: decodedToken.given_name || '',
        lastName: decodedToken.family_name || '',
        picture: '', // Apple doesn't provide profile pictures via OAuth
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

      this.$router.go(-1);
    } else {
      console.error("Backend validation failed", response.statusText);
    }
  } catch (error) {
    console.error("Error during token validation", error);
    alert("Erreur lors de la connexion. Veuillez réessayer.");
  }
},
async appleClicked() {
  const clientId = 'com.login.orbis';
  const redirectUri = encodeURIComponent('https://orbis-solidarity.com/applecallback');
  const state = 'apple';
  // Changed response_mode to 'query' instead of 'form_post' for client-side handling
  const authorizationUrl = `https://appleid.apple.com/auth/authorize?response_type=code&client_id=${clientId}&redirect_uri=${redirectUri}&scope=name%20email&response_mode=query&state=${state}`;

  window.location.href = authorizationUrl;
},
    signIn() {
      this.$router.push('/signin'); 
    },
 async loginUserAsync(email, password) {
      const url = `${this.ApiUrl}/api/v1/UserAuth/Login`;

      const formData = new FormData();
      formData.append('email', email);
      formData.append('password', password);

      const response = await fetch(url, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(await response.text());
      }

      return await response.json(); 
    },
   async login() {
  try {
    const blockedUntil = localStorage.getItem('blockedUntil');
    if (blockedUntil && new Date(blockedUntil) > new Date()) {
      alert('Too many login attempts. Try again later.');
      return;
    }

    const url = `${this.ApiUrl}/api/v1/users/RecoverWithEmailPassword`;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        email: this.email,
        password: this.password,
      }),
    });

    if (!response.ok) {
      throw new Error("Invalid email or password");
    }

    const { token, refreshToken, ...user } = await response.json();

    this.$store.commit('setToken', { token, refreshToken });
    this.$store.commit('setUser', user);

    localStorage.setItem('user', JSON.stringify(user));
    localStorage.removeItem('loginAttempts');
    localStorage.removeItem('blockedUntil');

    this.$router.go(-1);
    return { success: true };

  } catch (err) {
    let loginAttempts = parseInt(localStorage.getItem('loginAttempts') || "0") + 1;
    localStorage.setItem('loginAttempts', loginAttempts);

    if (loginAttempts >= 5) {
      const until = new Date();
      until.setMinutes(until.getMinutes() + 5);
      localStorage.setItem('blockedUntil', until.toISOString());
    }

    alert("Login failed: " + err.message);
    return { success: false };
  }
  },
  },
});
</script>

<style scoped>
.login-container {
  background: linear-gradient(to right, #ffbc00, #ff8c00);
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  color: #fff;
  font-family: 'Roboto', sans-serif;
}

.form-and-image-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: rgba(255, 255, 255, 0.9); 
  padding: 40px;
  border-radius: 15px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
  width: 80%; 
}

.form-container {
  width: 50%;
  text-align: center;
}

.title {
  font-size: 24px;
  margin-bottom: 20px;
  color: #ff7f50;
}

.input-field {
  width: 100%;
  height: 45px;
  margin: 10px 0;
  padding: 12px;
  border-radius: 25px;
  border: 1px solid #ff7f50; 
  background-color: #fff5e6; 
  color: #333;
  font-size: 16px;
}

.primary-button {
  width: 100%;
  height: 50px;
  margin: 20px 0;
  padding: 10px;
  border: none;
  border-radius: 25px;
  background-color: #ff8c00;
  color: white;
  font-size: 16px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.primary-button:hover {
  background-color: #ff5733; 
}

.password-reset, .register-section {
  margin: 10px 0;
}

.forget-label, .action-label {
  font-size: 14px;
  color: #ff7f50; 
  cursor: pointer;
  text-decoration: underline;
}

.forget-label:hover, .action-label:hover {
  color: #ff5733; 
}

.separator-grid {
  display: flex;
  align-items: center;
  margin: 20px 0;
}

.separator-line {
  height: 1px;
  flex-grow: 1;
  background-color: #ff7f50;
}

.separator-label {
  font-size: 16px;
  color: #ff7f50; 
  margin: 0 10px;
}

.social-login-icons {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 20px;
}

.social-icon {
  width: 40px;
  height: 40px;
  cursor: pointer;
  transition: transform 0.3s ease;
}

.social-icon:hover {
  transform: scale(1.1);
}

.lottie {
  width: 150px;
  height: 150px;
  margin-bottom: 20px;
}

.image-container {
  width: 50%; 
  display: flex;
  justify-content: center;
  align-items: center;
}

.side-image {
  width: 80%; 
  height: auto;
  border-radius: 15px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1); 
}

@media screen and (max-width: 768px) {
  .form-and-image-container {
    flex-direction: column;
    padding: 20px;
  }

  .form-container {
    width: 100%;
    margin-bottom: 20px;
  }

  .image-container {
    display: none;
  }

  .side-image {
    display: none; 
  }
}
</style>
