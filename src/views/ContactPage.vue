<template>
    <div class="contact-page">
      <h2>Contact Customer Service</h2>
      <p>If you have any questions or issues, please leave us a message, and we will get back to you as soon as possible.</p>
  
      <form @submit.prevent="submitMessage" class="contact-form">
        <div class="form-group">
          <label for="message">Your Message:</label>
          <textarea v-model="message" id="message" rows="5" required></textarea>
        </div>
        <button type="submit" class="submit-btn">Send Message</button>
      </form>
  
      <div v-if="messageStatus" class="status-message">
        <p>{{ messageStatus }}</p>
      </div>
    </div>
  </template>
  
  <script>
  import { mapGetters } from 'vuex';
  import { defineComponent } from 'vue';
  import axios from 'axios';

  export default {
    data() {
      return {
        ApiUrl: import.meta.env.VITE_APP_API_URL,
        message: '',
        messageStatus: '',
      };
    },
    computed: {
    ...mapGetters(['getUser']),
    },
    methods: {
        async submitMessage() {
      if (this.message.trim()) {
        const userId = this.getUser.userId;
        const token = this.$store.getters.getToken;
        const newMessage = {
          content: this.message,
          userId: userId,
          client: true
        };

        try {
          const response = await axios.post(`${this.ApiUrl}/api/v1/Messages`, newMessage, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });

          if (response.status === 200) {
            alert("Your message has been sent successfully.")
            this.message = '';
          }
        } catch (error) {
          console.error('Error sending message:', error);
        }
      }
    },
    },
  };
  </script>
  
  <style scoped>
  .contact-page {
    max-width: 600px;
    margin: 0 auto;
    padding: 20px;
    background-color: #fff;
    border-radius: 8px;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  }
  
  h2 {
    color: #2c3e50;
    text-align: center;
  }
  
  p {
    color: #7f8c8d;
    text-align: center;
  }
  
  .contact-form {
    display: flex;
    flex-direction: column;
  }
  
  .form-group {
    margin-bottom: 15px;
  }
  
  .form-group label {
    font-size: 14px;
    color: #2c3e50;
  }
  
  .form-group input,
  .form-group textarea {
    width: 100%;
    padding: 10px;
    font-size: 16px;
    border-radius: 4px;
    border: 1px solid #ccc;
  }
  
  .submit-btn {
    padding: 10px 20px;
    font-size: 16px;
    background-color: #ff7f50;
    color: #fff;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    transition: background-color 0.3s ease;
  }
  
  .submit-btn:hover {
    background-color: #e67e22;
  }
  
  .status-message {
    margin-top: 20px;
    text-align: center;
    font-size: 16px;
    color: #27ae60;
  }
  
  .status-message.error {
    color: #e74c3c;
  }
  </style>
  