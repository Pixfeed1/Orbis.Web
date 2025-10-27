<template>
  <div class="main-container">
    <div class="form-card">
      <form @submit.prevent="publishActivity" class="form-container">
        <div class="row">
          <div class="col-lg-6">
            <div class="form-group">
              <label for="name" class="label">
                Enter name: <span class="text-danger">*</span>
              </label>
              <input type="text" id="name" v-model="selectedActivity.name" class="input" placeholder="Enter name" required />
            </div>
          </div>
          <div class="col-lg-6">
            <div class="form-group">
              <label for="category" class="label">
                Select category: <span class="text-danger">*</span>
              </label>
              <select id="category" v-model="newActivity.categoryId" class="input" required>
                <option v-for="category in categories" :key="category.id" :value="category.id">
                  {{ category.name }}
                </option>
              </select>
            </div>
          </div>
        </div>

        <div class="row">
          <div class="col-lg-6">
            <div class="form-group">
              <label for="location" class="label">
                Enter location: <span class="text-danger">*</span>
              </label>
              <input v-model="selectedActivity.location" id="location" placeholder="Enter location" @input="onTextChanged" :style="{ color: textColor }" class="input" />
            </div>
          </div>
          <div class="col-lg-6">
            <div class="form-group">
              <label for="maxParticipants" class="label">
                Max participants: <span class="text-danger">*</span>
              </label>
              <input type="number" id="maxParticipants" v-model="selectedActivity.MaxJoin" class="input" placeholder="Enter max participants" required />
            </div>
          </div>
        </div>

        <div class="row">
          <div class="col-lg-6">
            <div class="form-group">
              <label for="startDate" class="label">
                Start Date: <span class="text-danger">*</span>
              </label>
              <input type="date" id="startDate" v-model="selectedActivity.startDate" class="input" required />
            </div>
          </div>
          <div class="col-lg-6">
            <div class="form-group">
              <label for="endDate" class="label">
                End Date: <span class="text-danger">*</span>
              </label>
              <input type="date" id="endDate" v-model="selectedActivity.endDate" class="input" required />
            </div>
          </div>
        </div>

        <div class="row">
          <div class="col-md-12">
            <label for="description" class="label">
              Description: <span class="text-danger">*</span>
            </label>
            <textarea id="description" v-model="selectedActivity.description" class="input" placeholder="Enter description" required></textarea>
          </div>
        </div>

        <ul class="suggestions">
          <li v-for="suggestion in suggestions" :key="suggestion" class="suggestion-item">
            {{ suggestion }}
          </li>
        </ul>

        <div class="image-upload">
          <label for="image" class="upload-container">
            <img v-if="newActivity.selectedImage" :src="newActivity.selectedImageURL" alt="Selected Image" class="upload-icon" />
            <span v-else>
              <img src="/src/images/camera.png" alt="Upload Image" class="upload-icon" />
            </span>
          </label>
          <input type="file" id="image" @change="handleImageChange" accept="image/*" class="input" style="display: none;" />
        </div>

        <button type="submit" class="submit-button">Publish Activity</button>
      </form>
    </div>
  </div>
</template>

<script>

import axios from 'axios';

export default {
  data() {
    return {
      ApiUrl: import.meta.env.VITE_APP_API_URL,
      newActivity: {
        name: "",
        categoryId: null,
        description: "",
        maxParticipants: 0,
        location: "",
        startDate: "",
        endDate: "",
        selectedImage: null,
        selectedImageURL: null,
        categoriesId: null,
      },
      selectedActivity: {
        name: "", 
        description: "",
        location: "",
      },
      categories: [],
    };
  },
  mounted() {
    this.fetchCategories();
    this.loadSelectedActivity();
  },
  methods: {
    async loadSelectedActivity() {
      try {
        const token = this.$store.getters.getToken; 
        const activityId = this.$route.params.id; 
        const response = await axios.get(`${this.ApiUrl}/api/v1/Activities/${activityId}`, {
      headers: {
        Authorization: `Bearer ${token}`, 
      },
    });

        this.selectedActivity = response.data;
      } catch (error) {
        console.error('Error loading selected activity:', error);
      }
    },
    async uploadImage() {
      try {
        const data = {
          "id": 0,
          "category_id": 2,
          "blob": this.newActivity.selectedImageURL.split(',')[1]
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

      this.newActivity.selectedImage = file;

      const reader = new FileReader();
      reader.onload = () => {
        this.newActivity.selectedImageURL = reader.result;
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
    async publishActivity() {
  try {
    const imageId = await this.uploadImage();

    this.newActivity.image_id = imageId;
    this.newActivity.categoriesId = this.newActivity.categoryId;
    this.newActivity.location = this.selectedActivity.location;
    this.newActivity.description = this.selectedActivity.description;
    this.newActivity.maxParticipants = parseInt(this.selectedActivity.MaxJoin);
    this.newActivity.startDate = this.selectedActivity.startDate;
    this.newActivity.endDate = this.selectedActivity.endDate;
    this.newActivity.name = this.selectedActivity.name;
    this.newActivity.groupId = 2;
    this.newActivity.blob = "10";

    const activityId = this.$route.params.id; 

    const token = this.$store.getters.getToken; 

    const url = `${this.ApiUrl}/api/v1/Activities/${activityId}`; 

    const requestOptions = {
      method: 'PUT', 
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`, 
      },
      body: JSON.stringify(this.newActivity),
    };

    const response = await fetch(url, requestOptions);

    if (!response.ok) {
      alert("Not updated");
      throw new Error(`Network response was not ok, status: ${response.status}`);
    }

    alert("Updated successfully");

    this.$router.go(-1);
  } catch (error) {
    console.error('Error updating activity:', error);
  }
}, 
},
};
</script>

<style scoped>
.main-container {
  background: linear-gradient(to right, #fdb213, #fdc91d);
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
  box-sizing: border-box;
}

.form-card {
  background-color: #ffe8a1;
  padding: 30px;
  border-radius: 10px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 600px;
}

.input {
  margin-bottom: 15px;
  padding: 12px;
  width: 100%;
  border-radius: 8px;
  border: 1px solid #ccc;
  box-sizing: border-box;
  font-size: 16px;
  background-color: #f9f9f9;
}

.input:focus {
  border-color: #fdc91d;
  outline: none;
  box-shadow: 0 0 5px rgba(253, 201, 29, 0.5);
}

.label {
  color: #333;
  font-weight: bold;
  margin-bottom: 5px;
  font-size: 14px;
}

.text-danger {
  color: red;
}

.submit-button {
  background-color: #fdc91d;
  color: white;
  padding: 12px 24px;
  border: none;
  border-radius: 25px;
  cursor: pointer;
  width: 350px;
  font-size: 18px;
  margin-top: 20px;
  transition: background-color 0.3s ease;
  display: block; 
  margin: 20px auto; 
  width: 350px;
  text-align: center;
}

.submit-button:hover {
  background-color: #fdb213;
}

.image-upload {
  text-align: center;
  margin-top: 15px;
}

.upload-icon {
  max-width: 80px;
  height: auto;
  margin: auto;
  cursor: pointer;
}

.suggestions {
  list-style: none;
  padding: 0;
  margin-top: 10px;
  color: #777;
}

.suggestion-item {
  font-size: 14px;
  padding: 8px;
  background-color: #f1f1f1;
  margin-bottom: 5px;
  border-radius: 5px;
}

@media (max-width: 600px) {
  .submit-button {
    display: block;
    margin: 20px auto 0; 
    width: 100%; 
    max-width: 350px;
  }
}
</style>