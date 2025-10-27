<template>
    <div v-if="visible" class="popup-overlay">
      <div class="popup-container">
        <h2 class="popup-title">🎁 Premium Features</h2>
        <ul class="popup-list">
          <li>👑 Create more funds</li>
          <li>📞 Call Summary with AI</li>
          <li>🎯 Priority support</li>
        </ul>
        <p class="popup-price">$9.99/month</p>
        <button class="popup-button subscribe" @click="triggerSubscribe">Subscribe 👑</button>
        <button class="popup-button close" @click="close">Close ❌</button>
      </div>
    </div>
  </template>
  
  <script>
  export default {
    props: {
      visible: {
        type: Boolean,
        required: true,
      },
    },
    methods: {
      triggerSubscribe() {
        this.$emit('subscribe');
      },
      close() {
        this.$emit('close');
      }
    }
  };
  </script>
  
  <style scoped>
  .popup-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.5);
    display: flex;
    justify-content: center;
    align-items: center;
  }
  
  .popup-container {
    background-color: #f0f0f5;
    width: 400px;
    padding: 30px;
    border-radius: 15px;
    text-align: center;
  }
  
  .popup-title {
    font-size: 1.8em;
    color: darkorange;
    margin-bottom: 20px;
  }
  
  .popup-list {
    list-style-type: none;
    padding: 0;
    font-size: 1.2em;
    color: black;
  }
  
  .popup-list li {
    margin: 10px 0;
  }
  
  .popup-price {
    font-size: 1.5em;
    color: darkorange;
    margin: 20px 0;
    font-weight: bold;
  }
  
  .popup-button {
    background-color: darkorange;
    color: white;
    padding: 10px;
    border: none;
    border-radius: 10px;
    cursor: pointer;
    width: 80%;
    margin: 10px 0;
  }
  
  .popup-button.close {
    background-color: grey;
  }
  </style>
  