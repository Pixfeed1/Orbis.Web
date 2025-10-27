<template>
  <div class="container">
    <label for="image" class="image-upload">
      <img v-if="selectedImage" :src="selectedImageURL" alt="Selected Image" class="upload-icon" />
      <span v-else>
        <img src="/src/images/camera.png" alt="Upload Image" class="upload-icon" />
      </span>
    </label>
    <input type="file" id="image" @change="handleImageChange" accept="image/*" class="input" style="display: none;" />

    <div class="form-container">
      <input v-model="email" placeholder="Email" class="input-field" required/>
      <input v-model="name" placeholder="Name" class="input-field" required/>
      <input v-model="number" placeholder="Phone Number" class="input-field" required />
      <input v-model="password" placeholder="Password" type="password" class="input-field" required/>
      <input v-model="confirmPassword" placeholder="Confirm password" type="password" class="input-field" required/>
      <input v-model="enterCode" placeholder="Verification Code" class="input-field" v-if="showEnterCodeInput" required/>
      <button @click="register">Register</button>
    </div>
  </div>
</template>

<script>
import axios from 'axios';

export default {
  data() {
    return {
      ApiUrl: import.meta.env.VITE_APP_API_URL,
      email: '',
      name: '',
      password: '',
      confirmPassword: '',
      verificationCode: '',
      enterCode: '',
      showEnterCodeInput: false,
      verificationEmailSent: false,
      selectedImage: null,
      selectedImageURL: null,
      number: '', 
    };
  },
  methods: {
    async uploadImage() {
      try {
        const data = {
          "id": 0,
          "category_id": 2,
          "blob": this.selectedImageURL.split(',')[1]
        }
        const response = await axios.post(`${this.ApiUrl}/api/v1/Images`, data);
        console.log("response",response)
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
    async validateVerificationCode() {
      try {
        const Url = `${this.ApiUrl}/api/v1/Users/ValidateVerificationCode`; 

        const response = await axios.post(Url, {
          enteredCode: this.enterCode,
          verificationCode: this.verificationCode
        });

        if (response.status === 200) {
          return response.data; 
        } else {
          console.error('Failed to validate verification code:', response.statusText);
          return false;
        }
      } catch (error) {
        console.error('Error validating verification code:', error);
        return false;
      }
    },
    async sendVerificationEmail() {
      try {
        this.verificationCode = this.generateVerificationCode() 
        const Url = `${this.ApiUrl}/api/v1/Users/SendVerificationCodeEmail`; 
        const response = await fetch(Url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            recipientEmail: this.email,
            userName: this.name,
            body: this.verificationCode
          })
        });
        if (response.ok) {
          alert('Verification email sent successfully');
        } else {
          const errorData = await response.json();
          console.error('Error sending verification email:', errorData);
          alert('Error sending verification email');
        }
      } catch (error) {
        console.error('Error sending verification email request:', error);
        alert('Error sending verification email request');
      }
    },
    generateVerificationCode() {
      return Math.random().toString(36).substring(2, 8);
    },
  async checkIfAccountExists(email) {
   try {
    const Url = `${this.ApiUrl}/api/v1/Users/GetUserByEmail/${email}`;
    const response = await axios.get(Url);
    return response.data;  
  } catch (error) {
    if (error.response && error.response.status === 404) {
      return null;  
    }
    console.error('Error checking account existence:', error);
    throw error; 
  }
},
async checkIfUserNameExists(name) {
  try {
    const Url = `${this.ApiUrl}/api/v1/Users/CheckUserName/${name}`;
    const response = await axios.get(Url);
    return response.data;  
  } catch (error) {
    if (error.response && error.response.status === 404) {
      return null; 
    }
    console.error('Error checking username existence:', error);
    throw error;  
  }
},
    validateInputs() {
      if (!this.number || this.number.length < 10 || !this.number.startsWith('+')) {
        alert("Enter a valid number starting with the country code (e.g., +33)");
        return false;
      }

      if (!this.password) {
        alert("Password cannot be empty");
        return false;
      }

      if (this.password.length < 8) {
        alert("Your password must be at least 8 characters long");
        return false;
      }

      if (!/[A-Z]/.test(this.password)) {
        alert("Your password must contain at least one uppercase letter");
        return false;
      }

      if (!/[a-z]/.test(this.password)) {
        alert("Your password must contain at least one lowercase letter");
        return false;
      }

      if (!/\d/.test(this.password)) {
        alert("Your password must contain at least one digit");
        return false;
      }

      if (!/[!@#$%^&*(),.?":{}|<>]/.test(this.password)) {
        alert("Your password must contain at least one special character");
        return false;
      }

      if (!this.email || !this.name || !this.password || !this.email.includes('@') || !this.email.includes('.')) {
        alert("Incorrect information provided");
        return false;
      }

      return true;
    },
    async register() {
      try {
       if (!this.validateInputs()) return;

        if (this.password !== this.confirmPassword) {
          alert("Password and confirm password do not match");
          return;
        }

        if (this.showEnterCodeInput) {
          const isCodeValid = await this.validateVerificationCode();
          if (!isCodeValid) {
            alert("Verification code is not valid or has expired.");
            return;
          }
        }

        const emailExists = await this.checkIfAccountExists(this.email);
        if (emailExists) {
          alert("Email is already taken.");
          return;
        }

        const usernameExists = await this.checkIfUserNameExists(this.name);
        if (usernameExists) {
          alert("Username is already taken.");
          return;
        }

        if (!this.verificationEmailSent) {
          await this.sendVerificationEmail();
          this.verificationEmailSent = true;
          this.showEnterCodeInput = true; 
          return;
        }

        const imageId = await this.uploadImage();
        const identityId = this.generateGuid();

        const formData = new FormData();
        formData.append("Email", this.email);
        formData.append("Name", this.name);
        formData.append("Password", this.password);
        formData.append("IdentityId", identityId);
        formData.append("Number", this.number);
        formData.append("Image_id", imageId);
        formData.append("Point", 1);
        formData.append("DeviceToken", "0");

        const Url = `${this.ApiUrl}/api/v1/UserAuth/RegisterUser`;
        const response = await fetch(Url, {
          method: 'POST',
          body: formData,
        });

        if (response.ok) {
          alert("Registration successful!");
          this.$router.push('/logout'); 
        } else {
          const errorData = await response.json();
          console.error('API Error:', errorData);
          alert("Registration failed: " + errorData.message);
        }
      } catch (error) {
        console.error('Fetch Error:', error);
        alert("Registration failed: " + error.message);
      }
    },
    generateGuid() {
      return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0,
          v = c == 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
      });
    }
  }
};
</script>


<style scoped>
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  body {
    background-color: #f5f5f5;
    font-family: 'Roboto', sans-serif;
  }

  .container {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100vh;
    background: linear-gradient(to right, #ffbc00, #ff8c00);
    padding: 20px;
  }

  .form-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
    max-width: 400px;
    background-color: #fff;
    padding: 20px;
    border-radius: 10px;
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
  }

  .input-field {
    width: 100%;
    height: 45px;
    margin: 10px 0;
    padding: 10px;
    border: 1px solid #ddd;
    border-radius: 8px;
    font-size: 16px;
    outline: none;
    transition: border 0.3s ease;
  }

  .input-field:focus {
    border-color: #ff8c00;
  }

  .upload-icon {
    max-width: 150px;
    max-height: 150px;
    border-radius: 50%;
    cursor: pointer;
    transition: transform 0.2s ease;
  }

  .upload-icon:hover {
    transform: scale(1.1);
  }

  button {
    width: 100%;
    height: 45px;
    margin: 10px 0;
    padding: 10px;
    background-color: #ff8c00;
    color: white;
    font-size: 16px;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    transition: background-color 0.3s ease, transform 0.2s ease;
  }

  button:hover {
    background-color: #e67e00;
    transform: translateY(-2px);
  }

  input::placeholder {
    color: #aaa;
    font-size: 16px;
  }

  label {
    font-size: 14px;
    color: #333;
    text-align: center;
    margin: 10px 0;
  }

  .action-image {
    width: 50px;
    height: 50px;
    margin: 10px;
    cursor: pointer;
  }

  @media (max-width: 768px) {
    .container {
      padding: 10px;
    }
    .form-container {
      width: 90%;
    }
  }

  @media (max-width: 480px) {
    .input-field {
      width: 100%;
    }
    button {
      width: 100%;
    }
  }
</style>