<template>
  <div class="main-container">
    <div v-if="user">
      <div class="profile-container">
        <div>
          <img 
            :src="selectedImageURL || imageProfileUrl" 
            alt="Profile Image" 
            class="profile-image" 
            @click="triggerImageUpload" 
          />
          <input 
            ref="fileInput" 
            type="file" 
            @change="handleImageChange" 
            style="display: none;" 
          />
        </div>

        <div class="user-info">
          <div>
            <strong>Username : </strong>
            <span v-if="!isEditingUserInfo">{{ name }}</span>
            <input v-else v-model="newUserName" type="text" placeholder="Username" class="input-field" />
          </div>

          <div>
            <strong>Email : </strong>
            <span v-if="!isEditingUserInfo">{{ email }}</span>
            <input v-else v-model="newEmail" type="email" placeholder="Email" class="input-field" />
          </div>

          <p><strong>Phone Number : </strong> {{ number }}</p>
        </div>
      </div>

      <div v-if="showVerificationCodeInput">
        <input v-model="verificationCode" placeholder="Enter Verification Code" class="input-field" required />
        <button class="action-btn" @click="validateVerificationCode">Verify Code</button>
      </div>

      <div class="button-row">
        <button @click="toggleEdit" class="action-btn">{{ isEditingUserInfo ? 'Cancel' : 'Edit' }}</button>
        <button @click="updateUserInfo" class="action-btn" :disabled="emailVerificationPending">Update</button>
    </div>

    <div class="button-row">
      <button @click="showPasswordChange" class="action-btn">Change Password</button>
      <button @click="showPhoneNumberInput" class="action-btn">Change Number</button>
    </div>

      <div v-if="showChangePassword" class="change-password-section">
        <input v-model="currentPassword" type="password" placeholder="Current Password" class="input-field" required />
        <input v-model="newPassword" type="password" placeholder="New Password" class="input-field" required />
        <input v-model="confirmPassword" type="password" placeholder="Confirm New Password" class="input-field" required />
        <button @click="updatePassword" class="action-btn">Update Password</button>
      </div>

      <div v-if="showPhoneNumber" class="change-password-section">
        <input v-model="newPhoneNumber" placeholder="Enter New Phone Number" class="input-field" required />
        <input v-model="enterCode" placeholder="Verification Code" class="input-field" v-if="showEnterCodeInput" required />
        <button @click="changeNumber" class="action-btn" v-if="showValidateButton">Validate</button>
      </div>
    </div>

    <div class="option">
      <button @click="logout" class="logout-btn">Logout</button>
      <button @click="deleteUser" class="delete-btn">Delete Account</button>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex';
import { defineComponent } from 'vue';
import axios from 'axios';

export default defineComponent({
  data() {
    return {
      ApiUrl: import.meta.env.VITE_APP_API_URL,
      name: '',
      email: '',
      number: '',
      profileImageSource: '',
      oldEmail: '',
      imagesId: 0,
      createdDate: '',
      verificationCode: '',
      enterCode: '',
      showEnterCodeInput: false,
      showPhoneNumber: false,
      newPhoneNumber: '',
      showValidateButton: false,
      imageProfileUrl: '',
      showChangePassword: false, 
      isEditingUserInfo: false,
      newUserName: '',
      newEmail: '',
      selectedImage: null,
      selectedImageURL: null,
      verificationCode: '',
      showVerificationCodeInput: false,
      emailVerificationPending: false,
      emailChangeInitiated: false,
    };
  },
  computed: {
    ...mapGetters(['getUser']),
    user() {
      return this.getUser;
    },
  },
  async mounted() {
   const userId = this.getUser.userId || this.getUser.id;
  if (!userId) {
    console.error("User ID not found");
    return;
  }
  await this.loadUser(userId);
    if (userId) {
      try {
        this.imageProfileUrl = await this.loadProfileImage(userId);
      } catch (error) {
        console.error('Failed to load profile image:', error);
      }
    }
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
        this.email = user.email;
        this.number = user.number;
        this.oldEmail = this.email;
        this.imagesId = user.imagesId ?? 0;
        this.createdDate = user.createdDate;
      } catch (error) {
        console.error('Erreur lors du chargement de l\'utilisateur:', error);
      }
    },
    async changeEmail() {
      try {
        if (!this.newEmail || !this.newEmail.includes('@')) {
          alert('Please enter a valid email');
          return;
        }

        const token = this.$store.getters.getToken; 
        const response = await fetch(`${this.ApiUrl}/api/v1/users/SendVerificationCodeEmail`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            RecipientEmail: this.newEmail,
            UserName: this.newEmail,
            Body: Math.floor(100000 + Math.random() * 900000).toString() 
          }),
        });

        if (response.ok) {
          alert('Verification code sent to your email!');
          this.showVerificationCodeInput = true;
          this.emailVerificationPending = true; 
        } else {
          alert('Failed to send verification code');
        }
      } catch (error) {
        console.error('Error during password recovery', error);
      }
    },
    async validateVerificationCode() {
      try {
        const token = this.$store.getters.getToken; 
        const response = await fetch(`${this.ApiUrl}/api/v1/users/ValidateVerificationCode`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
             Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            enteredCode: this.verificationCode,
            verificationCode: this.verificationCode,
            phoneNumber: "+33544455"
          }),
        });

        if (response.ok) {
          alert('Verification successful!');
          this.emailVerificationPending = false;
          this.showVerificationCodeInput = false;
          await this.updateUserInfo();
        } else {
          alert('Invalid verification code');
        }
      } catch (error) {
        console.error('Error validating code', error);
      }
    },
    triggerImageUpload() {
      this.$refs.fileInput.click();
    },
    toggleEdit() {
      this.isEditingUserInfo = !this.isEditingUserInfo;
      if (!this.isEditingUserInfo) {
        this.newUserName = '';
        this.newEmail = '';
      }
    },
    async checkIfAccountExists(email) {
    try {
      const token = this.$store.getters.getToken; 
    const response = await axios.get(`${this.ApiUrl}/api/v1/users/GetUserByEmail/${email}`, {
      headers: {
        Authorization: `Bearer ${token}`, 
      },
    });

      if (response.status === 200) {
        console.log("Le compte existe.");
        return true;
      } else {
        console.log("Le compte n'existe pas.");
        return false;
      }
    } catch (error) {
      console.error(`Erreur lors de la vérification du compte : ${error.message}`);
      return false;
    }
  },
    async updateUserInfo() {
      try {
        const token = this.$store.getters.getToken; 
        const userId = this.getUser.userId;
        let imageId = null;

        if (this.emailVerificationPending) {
          alert('Please verify your email before updating!');
          return;
        }

       if (this.newEmail && !this.emailChangeInitiated) {
        const accountExists = await this.checkIfAccountExists(this.newEmail);

        if (accountExists) {
          alert("An account already exists with this email.");
          return;
        }
        else{
            await this.changeEmail();
            this.emailChangeInitiated = true;
            return; 
          }
      }

        if (this.selectedImageURL != null) {
           imageId = await this.uploadImage();
        }

        const userData = {
          id: userId,
          userId: userId,
          name: this.newUserName || this.user.userName,
          userName: this.newUserName || this.user.userName,
          email: this.newEmail || this.user.email,
          image_id: imageId || this.user.image_Id,
          groups: 2,
          modified_by: "System",
          active: 1,
          number: this.user.number,
          identityid: this.user.identityid || "1",
          passwordHash: this.user.passwordHash,
        };

        const response = await fetch(`${this.ApiUrl}/api/v1/Users`, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',  
            Authorization: `Bearer ${token}`,  
          },
          body: JSON.stringify(userData),
        });

        if (response.ok) {
          this.$store.commit('setUser', userData);
          localStorage.setItem('user', JSON.stringify(userData));
          alert('User profile updated successfully');
        } else {
          alert('Failed to update profile:', response.statusText);
        }
      } catch (error) {
        alert('Error updating user profile:', error);
      }
    },
    async uploadImage() {
      try {
        const data = {
          id: 0,
          category_id: 2,
          blob: this.selectedImageURL.split(',')[1]
        };

        const token = this.$store.getters.getToken; 
        const response = await axios.post(`${this.ApiUrl}/api/v1/Images`, data, {
      headers: {
        Authorization: `Bearer ${token}`, 
      },
    });

        return response.data.id;
      } catch (error) {
        console.error('Error uploading image:', error);
        throw error;
      }
    },
    handleImageChange(event) {
      const file = event.target.files[0];
      this.selectedImage = file;
      const reader = new FileReader();
      reader.onload = () => {
        this.selectedImageURL = reader.result;
      };
      reader.readAsDataURL(file);
    },
    async updatePassword() {
      if (this.newPassword !== this.confirmPassword) {
        alert('New password and confirmation do not match!');
        return;
      }

      const token = this.$store.getters.getToken; 
      const userId = this.getUser.userId;
      try {
        const response = await axios.put(`${this.ApiUrl}/api/v1/Users/UpdatePassword/${userId}`, {
          currentPassword: this.currentPassword,
          newPassword: this.newPassword,
        }, {
      headers: {
        Authorization: `Bearer ${token}`, 
      },
    });

        if (response.status === 200) {
          alert('Password updated successfully');
          this.currentPassword = '';
          this.newPassword = '';
          this.confirmPassword = '';
        } else {
          alert('Failed to update password');
        }
      } catch (error) {
        console.error('Error updating password:', error);
        alert('Failed to update password');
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
    async verifyCode() {
      try {
        const token = this.$store.getters.getToken; 
        const response = await fetch(`${this.ApiUrl}/api/v1/Users/VerifyPhoneNumber`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
             Authorization: `Bearer ${token}`, 
          },
          body: JSON.stringify({
            enteredCode: this.enterCode,
            verificationCode: this.verificationCode
          })
        });

        if (response.ok) {
          this.enterCode = '';
          this.showEnterCodeInput = false;
          return true;
        } else {
          console.error('Failed to verify code:', response.statusText);
          return false;
        }
      } catch (error) {
        console.error('Failed to verify code:', error);
        return false;
      }
    },
    async changeNumber() {
      try {
        if (!this.newPhoneNumber.startsWith('+')) {
        alert('Please enter a valid phone number with the country code starting with "+"');
        return;
      }
      
        if (!this.showEnterCodeInput) {
          this.verificationCode = this.generateVerificationCode();
          const token = this.$store.getters.getToken; 
          const Url = `${this.ApiUrl}/api/v1/Users/VerificationCodeNumber`;
          const response = await fetch(Url, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`, 
            },
            body: JSON.stringify({
              enteredCode: this.enterCode,
              verificationCode: this.verificationCode,
              phoneNumber: this.newPhoneNumber
            })
          });

          if (response.ok) {
            this.showEnterCodeInput = true;
            this.showValidateButton = true;
            return await response.json();
          } else {
            const errorMessage = await response.text();
            console.error('Failed to validate verification code:', errorMessage);
            return false;
          }
        } else {
          const isCodeValid = await this.verifyCode();
          if (!isCodeValid) {
            alert("Verification code is not valid or has expired.");
          } else {
            this.changePhoneNumber();
          }
        }
      } catch (error) {
        console.error('Failed to change number:', error);
      }
    },
    async changePhoneNumber() {
      try {
        const token = this.$store.getters.getToken;
    const userId = this.getUser.userId;
    const newPhoneNumber = this.newPhoneNumber;

    if (!newPhoneNumber) {
      console.error("Le nouveau numéro de téléphone n'est pas défini.");
      return;
    }

    const response = await axios.put(
      `${this.ApiUrl}/api/v1/Users/ChangePhoneNumber/${userId}`,
      null, 
      {
        params: {
          number: newPhoneNumber,
        },
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

        if (response.status === 200) {
          alert('Phone number updated successfully');
          this.newPhoneNumber = '';
          this.showPhoneNumber = false;
          this.showValidateButton = false;
        } else {
          alert('Failed to update phone number:', response.data);
        }
      } catch (error) {
        console.error('Failed to update phone number:', error);
      }
    },
    async deleteUser() {
    const confirmed = confirm("Are you sure you want to delete your account? This action cannot be undone.");
    if (confirmed) {
      try {
      const token = this.$store.getters.getToken;
      const userId = this.getUser.userId;
      const Url = `${this.ApiUrl}/api/v1/Users/UsersEntityDelete/${userId}`;
      
      const response = await axios.delete(Url, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      console.log("User deleted successfully:", response.data);
    } catch (error) {
      console.error("Error deleting user:", error.response || error.message);
    }
  }
},
    generateVerificationCode() {
      return Math.random().toString(36).substring(2, 8);
    },
    logout() {
      this.$store.dispatch('logout');
      this.$router.push('/logout');
    },
    showPhoneNumberInput() {
      this.showPhoneNumber = !this.showPhoneNumber; 
      this.showValidateButton = !this.showValidateButton;
    },
    showPasswordChange() {
      this.showChangePassword = !this.showChangePassword; 
    },
  }
});
</script>

<style scoped>
.main-container {
  padding: 20px;
  font-family: 'Arial', sans-serif;
  background-color: #f4f7fc;
  max-width: 100%;
  margin: auto;
  border-radius: 10px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.page-title {
  text-align: center;
  font-size: 24px;
  color: #333;
}

.profile-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 20px;
}

.profile-image {
  height: 120px;
  width: 120px;
  margin: 20px 0;
  border-radius: 50%;
  object-fit: cover;
  border: 4px solid #3498db;
}

.user-info p {
  margin: 10px 0;
  font-size: 16px;
  color: #555;
}

.action-btn {
  background-color: #3498db;
  color: white;
  padding: 8px 20px;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  transition: background-color 0.3s ease;
  margin: 10px;
  width: 200px;
}

.action-btn:hover {
  background-color: #2980b9;
}

.input-field {
  padding: 10px;
  margin: 10px 0;
  border: 1px solid #ddd;
  border-radius: 5px;
  width: 100%;
  max-width: 300px;
}

.logout-btn {
  background-color: #e74c3c;
  color: white;
  padding: 10px 20px;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  width: 350px;
  margin-top: 20px;
}

.logout-btn:hover {
  background-color: #c0392b;
}

.delete-btn {
  background-color: red;
  color: white;
  padding: 10px 20px;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  width: 350px;
  margin-top: 20px;
}

.option {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 20px;
}

.button-row {
  display: flex;
  justify-content: center; 
  gap: 10px; 
  margin: 10px 0; 
}

.change-password-section,
.showPhoneNumber {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  margin: 20px 0;
  padding: 10px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

</style>

