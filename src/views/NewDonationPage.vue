<template>
  <div class="main-container">
    <div>
      <form @submit.prevent="publishcharitie" class="form-container">
        <div class="row text-start">
          <div class="col-lg-6">
            <div class="form-group">
              <label>
                Enter name: <span class="text-danger">*</span>
              </label>
              <input type="text" id="name" v-model="newcharitie.name" class="input" placeholder="Enter name" required />
            </div>
          </div>
          <div class="col-lg-6">
            <div class="form-group">
              <label>
                Select category: <span class="text-danger">*</span>
              </label>
              <select id="category" v-model="newcharitie.categoryId" class="input" required>
                <option v-for="category in categories" :key="category.id" :value="category.id">
                  {{ category.name }}
                </option>
              </select>
            </div>
          </div>
        </div>

        <div class="row text-start">
          <div class="col-lg-6">
            <div class="form-group">
              <label>
                Enter location: <span class="text-danger">*</span>
              </label>
              <input v-model="newcharitie.location" placeholder="Enter location" @input="onTextChanged"
                :style="{ color: textColor }" class="input" />
            </div>
          </div>
          <div class="col-lg-6">
            <div class="form-group">
              <label>
                Goal: <span class="text-danger">*</span>
              </label>
              <input type="number" id="goal" v-model="newcharitie.Goal" class="input"
                placeholder="Enter your goal" required />
            </div>
          </div>
        </div>

        <div class="row text-start">
          <label class="col-form-label col-md-12">
          </label>
          <div class="col-md-12">
            <textarea id="description" v-model="newcharitie.description" class="input" placeholder="Enter description"
              required></textarea>
          </div>
        </div>

        <ul>
          <li v-for="suggestion in suggestions" :key="suggestion" class="suggestion-item">
            {{ suggestion }}
          </li>
        </ul>

        <label for="image" class="image-upload">
          <img v-if="newcharitie.selectedImage" :src="newcharitie.selectedImageURL" alt="Selected Image"
            class="upload-icon" />
          <span v-else>
            <img src="/src/images/camera.png" alt="Upload Image" class="upload-icon" />
          </span>
        </label>
        <input type="file" id="image" @change="handleImageChange" accept="image/*" class="input"
          style="display: none;" />

        <button type="submit" class="submit-button">Publish Charitie</button>
      </form>
    </div>
  </div>
</template>

<script>

import axios from 'axios';
import { mapGetters } from 'vuex';

export default {
data() {
  return {
    ApiUrl: import.meta.env.VITE_APP_API_URL,
    newcharitie: {
      name: "",
      categoryId: null,
      description: "",
      startDate: "",
      endDate: "",
      goal: 0,
      location: "",
      selectedImage: null,
      selectedImageURL: null,
      categoriesId: null,
    },
    categories: [], 
  };
},
mounted() {
  this.fetchCategories();
},
computed: {
    ...mapGetters(['getUser']),
  },
methods: {
  async uploadImage() {
      try {
        const data = {
          "id": 0,
          "category_id": 2,
          "blob": this.newcharitie.selectedImageURL.split(',')[1]
        }
        const token = this.$store.getters.getToken; 

        const response = await axios.post(`${this.ApiUrl}/api/v1/Images`, data, {
      headers: {
        Authorization: `Bearer ${token}`, 
      },
    });

        console.log("response",response)
        return response.data.id;
      } catch (error) {
        console.error('Error uploading image:', error);
        throw error;
      }
    },
  handleImageChange(event) {
    const file = event.target.files[0];

    this.newcharitie.selectedImage = file;

    const reader = new FileReader();
    reader.onload = () => {
      this.newcharitie.selectedImageURL = reader.result;
    };
    reader.readAsDataURL(file);
  },
  async fetchCategories() {
    try {
      const token = this.$store.getters.getToken; 
      const response = await fetch(`${this.ApiUrl}/api/v1/Categories/all`, {
      headers: {
        Authorization: `Bearer ${token}`, 
      },
    });

      if (!response.ok) {
        throw new Error(`Network response was not ok, status: ${response.status}`);
      }
      const data = await response.json();
      this.categories = data;
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  },
  async publishcharitie() {
    try {
      const token = this.$store.getters.getToken; 
      const userId = this.getUser.userId;

      const subscriptionResponse = await fetch(
          `${this.ApiUrl}/api/v1/Users/GetSubscriptionStatus/${userId}`, {
      headers: {
        Authorization: `Bearer ${token}`, 
      },
    });

        if (subscriptionResponse.ok) {
          const isSubscribed = await subscriptionResponse.json();

          const charitiesResponse = await fetch(
            `${this.ApiUrl}/api/v1/Charities/GetAllCharitiesByUserId/${userId}`, {
      headers: {
        Authorization: `Bearer ${token}`, 
      },
    });

          if (charitiesResponse.ok) {
            const charities = await charitiesResponse.json();

            if (!isSubscribed && charities && charities.length > 0) {
              alert("Attention: You must be subscribed to publish a charity!");
              return;
            }
          }
        }

        const userResponse = await fetch(
          `${this.ApiUrl}/api/v1/Users/GetUser/${userId}`, {
      headers: {
        Authorization: `Bearer ${token}`, 
      },
    });

        if (userResponse.ok) {
          const user = await userResponse.json();

          if (!user.StripeAccountId) {
            const response = await axios.post(`${this.ApiUrl}/api/v1/Charities/CreateAccountOnboardingLink/${userId}`, {
      headers: {
        Authorization: `Bearer ${token}`, 
      },
    });
          
          if (response.status === 200) {
            const accountLink = response.data.verificationUrl;
            window.open(accountLink, '_blank');
            return;
          } else {
            alert("Error: Failed to create Stripe onboarding link. Please try again.");
            return;
          }
        } 
      }

      const imageId = await this.uploadImage();
      this.newcharitie.userId = userId;
      this.newcharitie.imageId = imageId;

      this.newcharitie.categoriesId = this.newcharitie.categoryId;

      const response = await fetch(`${this.ApiUrl}/api/v1/charities`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`, 
        },
        body: JSON.stringify(this.newcharitie),
      });

      if (!response.ok) {
        alert("No published");
        throw new Error(`Network response was not ok, status: ${response.status}`);
      }

      const data = await response.json();
      alert("published successfully");
      this.$router.go(-1);
    } catch (error) {
      console.error('Error publishing charitie:', error);
    }
  },
},
};
</script>

<style scoped>
.main-container {
  background-color: #DD3CD6;
  text-align: center;
  padding: 20px;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
}

.upload-icon {
  max-width: 30%;
  height: 20%;
}

.form-container {
  display: flex;
  flex-direction: column;
  color: white;
  background-color: rgba(255, 255, 255, 0.1);
  padding: 20px;
  border-radius: 15px;
  width: 100%;
  max-width: 600px;
}

.label {
  margin-top: 10px;
  color: white;
}

.input {
  margin-bottom: 15px;
  padding: 10px;
  width: 100%;
  box-sizing: border-box;
  background-color: rgba(255, 255, 255, 0.1);
  color: white;
  border: 1px solid white;
  border-radius: 5px;
}

.input::placeholder {
  color: white;
}

.suggestions {
  list-style: none;
  padding: 0;
}

.suggestion-item {
  color: white;
}

.submit-button {
  background-color: darkorange;
  color: white;
  padding: 10px;
  border: none;
  border-radius: 25px;
  cursor: pointer;
  text-align: center;
  margin: auto;
  width: 300px;
  height: 45px;
  margin-top: 15px;
  font-size: 16px;
}

.submit-button:hover {
  background-color: #d77f29;
}

@media (max-width: 767px) {
  .form-container {
    padding: 15px;
    width: 100%;
  }

  .submit-button {
    display: block;
    margin: 20px auto 0; 
    width: 100%; 
    max-width: 350px;
  }
}
</style>