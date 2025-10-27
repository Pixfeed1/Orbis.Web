<template>
  <div class="main-container">
    <div class="form-card">
      <form @submit.prevent="publishClean" class="form-container">
        <div class="row">
          <div class="col-lg-6">
            <div class="form-group">
              <label for="name" class="label">
                Enter name: <span class="text-danger">*</span>
              </label>
              <input type="text" id="name" v-model="selectedClean.name" class="input" placeholder="Enter name" required />
            </div>
          </div>
          <div class="col-lg-6">
            <div class="form-group">
              <label for="description" class="label">
                Enter description: <span class="text-danger">*</span>
              </label>
              <textarea id="description" v-model="selectedClean.description" class="input" placeholder="Enter description" required></textarea>
            </div>
          </div>
        </div>

        <ul class="suggestions">
          <li v-for="suggestion in suggestions" :key="suggestion" class="suggestion-item">
            {{ suggestion }}
          </li>
        </ul>

        <div class="image-upload">
          <label for="image" class="upload-container">
            <img v-if="newClean.selectedImage" :src="newClean.selectedImageURL" alt="Selected Image" class="upload-icon" />
            <span v-else>
              <img src="/src/images/camera.png" alt="Upload Image" class="upload-icon" />
            </span>
          </label>
          <input type="file" id="image" @change="handleImageChange" accept="image/*" class="input" style="display: none;" />
        </div>

        <button type="submit" class="submit-button">Publish Clean</button>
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
        newClean: {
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
        selectedClean: {
          name: "", 
          description: "",
          location: "",
        },
        categories: [],
      };
    },
    mounted() {
      this.fetchCategories();
      this.loadSelectedClean();
    },
    methods: {
      async loadSelectedClean() {
        try {
          const token = this.$store.getters.getToken; 
          const CleanId = this.$route.params.id; 
          const response = await axios.get(`${this.ApiUrl}/api/v1/Clean/${CleanId}`, {
            headers: {
              Authorization: `Bearer ${token}`, 
            },
          });

          this.selectedClean = response.data;
        } catch (error) {
          console.error('Error loading selected Clean:', error);
        }
      },
      async uploadImage() {
        try {
          const data = {
            "id": 0,
            "category_id": 2,
            "blob": this.newClean.selectedImageURL.split(',')[1]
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
  
        this.newClean.selectedImage = file;
  
        const reader = new FileReader();
        reader.onload = () => {
          this.newClean.selectedImageURL = reader.result;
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
      async publishClean() {
    try {
      const imageId = await this.uploadImage();
  
      this.newClean.image_id = imageId;
      this.newClean.categoriesId = this.newClean.categoryId;
      this.newClean.location = this.selectedClean.location;
      this.newClean.description = this.selectedClean.description;
      this.newClean.maxParticipants = parseInt(this.selectedClean.MaxJoin);
      this.newClean.startDate = this.selectedClean.startDate;
      this.newClean.endDate = this.selectedClean.endDate;
      this.newClean.name = this.selectedClean.name;
      this.newClean.groupId = 2;
      this.newClean.blob = "10";
  
      const CleanId = this.$route.params.id; 

      const token = this.$store.getters.getToken; 
  
      const url = `${this.ApiUrl}/api/v1/Clean/${CleanId}`; 
  
      const requestOptions = {
        method: 'PUT', 
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`, 
        },
        body: JSON.stringify(this.newClean),
      };
  
      const response = await fetch(url, requestOptions);
  
      if (!response.ok) {
        alert("Not updated");
        throw new Error(`Network response was not ok, status: ${response.status}`);
      }
  
      alert("Updated successfully");
  
      this.$router.go(-1);
    } catch (error) {
      console.error('Error updating Clean:', error);
    }
  }, 
  },
  };
  </script>
  
  <style scoped>
  .main-container {
    background-color: #34CF1D; /* Light Green */
    min-height: 100vh;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 20px;
    box-sizing: border-box;
  }
  
  .form-card {
    background-color: #228B22; /* Dark Green */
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
    border: 1px solid #fff;
    box-sizing: border-box;
    font-size: 16px;
    background-color: transparent;
    color: white;
  }
  
  .input::placeholder {
    color: white;
  }
  
  .input:focus {
    border-color: #4CAF50; /* Lighter Green */
    outline: none;
    box-shadow: 0 0 5px rgba(76, 175, 80, 0.5);
  }
  
  .label {
    color: white;
    font-weight: bold;
    margin-bottom: 5px;
    font-size: 14px;
  }
  
  .text-danger {
    color: red;
  }
  
  .submit-button {
    background-color: #4CAF50; /* Lighter Green */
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
    text-align: center;
  }
  
  .submit-button:hover {
    background-color: #45a049; /* Darker Green */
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
    color: #fff;
  }
  
  .suggestion-item {
    font-size: 14px;
    padding: 8px;
    background-color: #388E3C; /* Medium Green */
    margin-bottom: 5px;
    border-radius: 5px;
  }
  
  @media (max-width: 600px) {
    .submit-button {
      width: 100%;
      max-width: 350px;
    }
  }
</style>
