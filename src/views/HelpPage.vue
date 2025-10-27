<template>
  <div class="messages-container">
    <ul class="messages-list">
      <li v-for="message in clientMessages" :key="message.id" class="message-card">
        <div v-if="userDetails[message.userId]" class="user-info">
          <p><strong>👤 Username:</strong> {{ userDetails[message.userId].name }}</p>
          <p><strong>📧 Email:</strong> {{ userDetails[message.userId].email }}</p>
        </div>
        <div v-else class="loading-info">
          <p>Loading user details...</p>
        </div>
        <div class="message-content">
          <p><strong>💬 Message:</strong> {{ message.content }}</p>
        </div>
        
        <div class="email-reply">
          <input
            type="text"
            v-model="message.replySubject"
            placeholder="Subject"
            class="email-input"
          />
          <textarea
            v-model="message.replyBody"
            placeholder="Your reply"
            class="email-textarea"
          ></textarea>
          <div class="buttons-container">
            <button @click="sendEmailReply(message)" class="send-email-btn">
              Reply
            </button>
            <button @click="deleteMessage(message.id)" class="delete-message-btn">
              Delete 
            </button>
          </div>
        </div>
      </li>
    </ul>
  </div>
</template>

<script>
import axios from 'axios';

export default {
  data() {
    return {
      ApiUrl: import.meta.env.VITE_APP_API_URL,
      clientMessages: [],
      userDetails: {}, 
    };
  },
  mounted() {
    this.fetchClientMessages();
  },
  methods: {
    async loadUser(userId) {
      try {
        const token = this.$store.getters.getToken;
        const userResponse = await axios.get(`${this.ApiUrl}/api/v1/users/getUser/${userId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const user = userResponse.data;
        this.userDetails[userId] = {
          name: user.name,
          email: user.email,
        };
      } catch (error) {
        console.error("Error loading user:", error);
      }
    },
    async deleteMessage(messageId) {
      try {
        const token = this.$store.getters.getToken;
        
        const response = await axios.delete(`${this.ApiUrl}/api/v1/messages/${messageId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.status === 200) {
          this.clientMessages = this.clientMessages.filter(message => message.id !== messageId);
          alert("Message successfully deleted.");
        } else {
          alert("Failed to delete message.");
        }
      } catch (error) {
        console.error("Error deleting message:", error);
        alert("Error deleting message.");
      }
    },
    async fetchClientMessages() {
      try {
        const token = this.$store.getters.getToken;
        const response = await fetch(`${this.ApiUrl}/api/v1/messages/client-messages`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          
          this.clientMessages = data.map((message) => ({
            ...message,
            replySubject: '',
            replyBody: '',
          }));

          for (const message of this.clientMessages) {
            if (!this.userDetails[message.userId]) {
              this.loadUser(message.userId);
            }
          }
        } else {
          console.error('Failed to fetch client messages');
        }
      } catch (error) {
        console.error('Error fetching client messages:', error);
      }
    },
    async sendEmailReply(message) {
      if (!message.replySubject || !message.replyBody) {
        alert("Subject and body are required.");
        return;
      }

      const user = this.userDetails[message.userId];
      if (!user) {
        alert("User details not loaded.");
        return;
      }

      try {
        const token = this.$store.getters.getToken;
        await axios.post(
          `${this.ApiUrl}/api/v1/users/SendSimpleEmail`,
          {
            recipientEmail: user.email,
            userName: user.name,
            subject: message.replySubject,
            body: message.replyBody,
          },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        alert("Email sent successfully!");
        message.replySubject = '';
        message.replyBody = '';
      } catch (error) {
        console.error("Error sending email:", error);
        alert("Failed to send email.");
      }
    },
  },
};
</script>

<style scoped>

.messages-container {
  font-family: 'Arial', sans-serif;
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
  background-color: #f9f9f9;
  border-radius: 10px;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
}

h2 {
  text-align: center;
  color: #333;
  margin-bottom: 20px;
}

.messages-list {
  list-style: none;
  padding: 0;
}

.message-card {
  background: #fff;
  margin-bottom: 15px;
  padding: 15px 20px;
  border-radius: 8px;
  border: 1px solid #e0e0e0;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.message-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.15);
}

.user-info p,
.message-content p {
  margin: 5px 0;
  color: #555;
}

.loading-info p {
  color: #888;
  font-style: italic;
}

strong {
  color: #3498db;
}

.message-card:last-child {
  margin-bottom: 0;
}

.email-reply {
  margin-top: 15px;
  padding: 10px;
  background-color: #f1f1f1;
  border-radius: 5px;
}

.email-input,
.email-textarea {
  width: 100%;
  margin-bottom: 10px;
  padding: 8px;
  border: 1px solid #ccc;
  border-radius: 4px;
}

.email-textarea {
  resize: vertical;
  height: 80px;
}

.buttons-container {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-top: 10px;
}

.send-email-btn,
.delete-message-btn {
  padding: 10px 15px;
  border-radius: 4px;
  cursor: pointer;
  flex: 1;
  max-width: 120px;
}

.send-email-btn {
  background-color: #3498db;
  color: white;
  border: none;
}

.send-email-btn:hover {
  background-color: #2980b9;
}

.delete-message-btn {
  background-color: red;
  color: white;
  border: none;
}

.delete-message-btn:hover {
  background-color: #e74c3c;
}

</style>
