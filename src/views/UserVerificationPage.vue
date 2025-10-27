<template>
    <div class="user-verification">
      <div class="image-card">
        <div class="image-preview">
          <img v-if="frontImageUrl" :src="frontImageUrl" alt="Front ID" class="image" />
          <div v-else class="placeholder">Front Side</div>
        </div>
        <div class="button-group">
          <button class="btn btn-camera" @click="captureFrontImage">📷 Take Photo</button>
          <button class="btn btn-gallery" @click="pickFrontImage">🖼️ Choose from Gallery</button>
        </div>
      </div>
  
      <div class="image-card">
        <div class="image-preview">
          <img v-if="backImageUrl" :src="backImageUrl" alt="Back ID" class="image" />
          <div v-else class="placeholder">Back Side</div>
        </div>
        <div class="button-group">
          <button class="btn btn-camera" @click="captureBackImage">📷 Take Photo</button>
          <button class="btn btn-gallery" @click="pickBackImage">🖼️ Choose from Gallery</button>
        </div>
      </div>
  
      <button class="btn btn-submit" @click="sendImages">📤 Submit Documents</button>
    </div>
  </template>
  
  <script>
  import axios from 'axios';
  import { mapGetters } from 'vuex';
  
  export default {
    data() {
      return {
        ApiUrl: import.meta.env.VITE_APP_API_URL,
        frontImage: null,
        frontImageUrl: null,
        backImage: null,
        backImageUrl: null,
      };
    },
    computed: {
      ...mapGetters(['getUser']),
    },
    methods: {
      async pickFrontImage() {
        const file = await this.pickImage();
        if (file) {
          this.frontImage = file;
          this.frontImageUrl = URL.createObjectURL(file);
        }
      },
      async captureFrontImage() {
        await this.pickFrontImage();
      },
      async pickBackImage() {
        const file = await this.pickImage();
        if (file) {
          this.backImage = file;
          this.backImageUrl = URL.createObjectURL(file);
        }
      },
      async captureBackImage() {
        await this.pickBackImage();
      },
      async pickImage() {
        return new Promise((resolve) => {
          const input = document.createElement('input');
          input.type = 'file';
          input.accept = 'image/*';
          input.onchange = (event) => resolve(event.target.files[0]);
          input.click();
        });
      },
      async sendImages() {
        if (!this.frontImage || !this.backImage) {
          alert('Please select both images.');
          return;
        }
  
        const confirm = window.confirm('Do you confirm sending the documents?');
        if (!confirm) return;
  
        const token = this.$store.getters.getToken; 
        const userId = this.getUser.userId;
  
        try {
          const frontImageId = await this.uploadImage(this.frontImage, 'front.jpg', token);
          const backImageId = await this.uploadImage(this.backImage, 'back.jpg', token);
  
          const formData = new FormData();
          formData.append("recto", frontImageId);
          formData.append("verso", backImageId);

          const response = await axios.post(
            `${this.ApiUrl}/api/v1/Users/UploadVerificationImages/${userId}`,
            formData, 
            {
              headers: { 
                Authorization: `Bearer ${token}`,
                "Content-Type": "multipart/form-data" 
              }
            }
          );

        if (response.status === 200 || response.status === 201) {
          alert('Your documents have been successfully submitted.');
        } else {
          console.error('Unexpected response:', response);
          alert('An issue occurred while submitting your documents.');
        }
        } catch (error) {
          alert('Error sending images: ' + error.message);
        }
      },
      async uploadImage(file, fileName, token) {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        await new Promise((resolve) => (reader.onload = resolve));
        const base64Image = reader.result.split(',')[1];
  
        const response = await axios.post(
          `${this.ApiUrl}/api/v1/Images`,
          { name: fileName, blob: base64Image, category_id: 2 },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        return response.data.id;
      },
    },
  };
  </script>
  
  <style scoped>
  .user-verification {
    text-align: center;
    max-width: 400px;
    margin: auto;
    padding: 20px;
    background: #f9f9f9;
    border-radius: 10px;
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  }
  
  .title {
    font-size: 20px;
    margin-bottom: 20px;
    color: #333;
  }
  
  .image-card {
    background: white;
    padding: 15px;
    border-radius: 10px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    margin-bottom: 20px;
    text-align: center;
  }
  
  .image-preview {
    width: 100%;
    height: 180px;
    display: flex;
    justify-content: center;
    align-items: center;
    background: #eee;
    border-radius: 8px;
    overflow: hidden;
  }
  
  .image {
    max-width: 100%;
    max-height: 100%;
  }
  
  .placeholder {
    font-size: 16px;
    color: #888;
  }
  
  .button-group {
    display: flex;
    justify-content: space-between;
    margin-top: 10px;
  }
  
  .btn {
    flex: 1;
    padding: 10px;
    border: none;
    border-radius: 5px;
    font-size: 14px;
    cursor: pointer;
    transition: 0.3s;
    margin: 5px;
  }
  
  .btn-camera {
    background: #007bff;
    color: white;
  }
  
  .btn-gallery {
    background: #28a745;
    color: white;
  }
  
  .btn-submit {
    background: #ff6600;
    color: white;
    width: 100%;
    margin-top: 15px;
    padding: 12px;
    font-size: 16px;
  }
  
  .btn:hover {
    opacity: 0.8;
  }
  </style>
  