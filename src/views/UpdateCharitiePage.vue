<template>
  <div class="main-container">
    <div class="form-card">
      <form @submit.prevent="publishCharitie" class="form-container">
        <div class="row">
          <div class="col-lg-6">
            <div class="form-group">
              <label for="name" class="label">
                Enter name: <span class="text-danger">*</span>
              </label>
              <input type="text" id="name" v-model="selectedCharitie.name" class="input" placeholder="Enter name" required />
            </div>
          </div>
          <div class="col-lg-6">
            <div class="form-group">
              <label for="category" class="label">
                Select category: <span class="text-danger">*</span>
              </label>
              <select id="category" v-model="newCharitie.categoryId" class="input" required>
                <option v-for="category in categories" :key="category.id" :value="category.id">
                  {{ category.name }}
                </option>
              </select>
            </div>
          </div>
        </div>

        <div class="row">
          <div class="col-md-12">
            <label for="description" class="label">
              Description: <span class="text-danger">*</span>
            </label>
            <textarea id="description" v-model="selectedCharitie.description" class="input" placeholder="Enter description" required></textarea>
          </div>
        </div>

        <ul class="suggestions">
          <li v-for="suggestion in suggestions" :key="suggestion" class="suggestion-item">
            {{ suggestion }}
          </li>
        </ul>

        <div class="image-upload">
          <label for="image" class="upload-container">
            <img v-if="newCharitie.selectedImage" :src="newCharitie.selectedImageURL" alt="Selected Image" class="upload-icon" />
            <span v-else>
              <img src="/src/images/camera.png" alt="Upload Image" class="upload-icon" />
            </span>
          </label>
          <input type="file" id="image" @change="handleImageChange" accept="image/*" class="input" style="display: none;" />
        </div>

        <button type="submit" class="submit-button">Publish Charitie</button>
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
        newCharitie: {
          name: "",
          categoryId: null,
          description: "",
          selectedImage: null,
          selectedImageURL: null,
          categoriesId: null,
        },
        selectedCharitie: {
          name: "", 
          description: "",
        },
        categories: [],
      };
    },
    mounted() {
      this.fetchCategories();
      this.loadSelectedCharitie();
    },
    methods: {
      async loadSelectedCharitie() {
        try {
          const token = this.$store.getters.getToken; 
          const CharitieId = this.$route.params.id; 
          const response = await axios.get(`${this.ApiUrl}/api/v1/Charities/${CharitieId}`, {
        headers: {
          Authorization: `Bearer ${token}`, 
        },
      });

          this.selectedCharitie = response.data;
        } catch (error) {
          console.error('Error loading selected Charitie:', error);
        }
      },
      async uploadImage() {
        try {
          const data = {
            "id": 0,
            "category_id": 2,
            "blob": this.newCharitie.selectedImageURL.split(',')[1]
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
  
        this.newCharitie.selectedImage = file;
  
        const reader = new FileReader();
        reader.onload = () => {
          this.newCharitie.selectedImageURL = reader.result;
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
      async publishCharitie() {
    try {
      const imageId = await this.uploadImage();
  
      this.newCharitie.image_id = imageId;
      this.newCharitie.categoriesId = this.newCharitie.categoryId;
      this.newCharitie.description = this.selectedCharitie.description;
      this.newCharitie.name = this.selectedCharitie.name;
      this.newCharitie.groupId = 2;
      this.newCharitie.blob = "10";
  
      const CharitieId = this.$route.params.id; 

      const token = this.$store.getters.getToken; 
  
      const url = `${this.ApiUrl}/api/v1/Charities/${CharitieId}`; 
  
      const requestOptions = {
        method: 'PUT', 
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`, 
        },
        body: JSON.stringify(this.newCharitie),
      };
  
      const response = await fetch(url, requestOptions);
  
      if (!response.ok) {
        alert("Not updated");
        throw new Error(`Network response was not ok, status: ${response.status}`);
      }
  
      alert("Updated successfully");
  
      this.$router.go(-1);
    } catch (error) {
      console.error('Error updating Charitie:', error);
    }
  }, 
  },
  };
  </script>
  
  <style scoped>
  .main-container {
    background: linear-gradient(to right, #d68cd6, #d6a1f2);
    min-height: 100vh;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 20px;
    box-sizing: border-box;
  }
  
  .form-card {
    background-color: #f8d8f8;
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
  