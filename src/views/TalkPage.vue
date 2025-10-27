<template>
  <div class="talk-page">
    <div class="background-overlay"></div>
    <div class="content-container">
      <h1 class="title">How can we help you?</h1>
      <p class="subtitle">Choose an option below to get started</p>
      <div class="button-group">
        <button class="talk-button" @click="onTalkClicked">I want to talk</button>
        <button class="help-button" @click="onHelpClicked">I want to help</button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      theme: '', 
    };
  },
  methods: {
    onTalkClicked() {
      this.$router.push('/talkdetails');
    },
    onHelpClicked() {
      this.$router.push('/helpdetails');
    },
  },
  beforeDestroy() {
    window.matchMedia('(prefers-color-scheme: dark)').removeEventListener('change', this.setTheme);
  },
};
</script>

<style scoped>
.talk-page {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  overflow: hidden;
  font-family: 'Arial', sans-serif;
}

.background-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.2), rgba(0, 0, 0, 0.8));
  z-index: 1;
  pointer-events: none;
}

.content-container {
  position: relative;
  z-index: 2;
  text-align: center;
  color: #fff;
}

.title {
  font-size: 3rem;
  margin-bottom: 10px;
}

.subtitle {
  font-size: 1.5rem;
  margin-bottom: 30px;
  color: white;
}

.button-group {
  display: flex;
  gap: 20px;
  justify-content: center;
  align-items: center;
}

button {
  padding: 20px 40px;
  font-size: 20px;
  font-weight: bold;
  border-radius: 50px;
  border: none;
  cursor: pointer;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

button:hover {
  transform: scale(1.05);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.2);
}

.talk-button {
  background: linear-gradient(to right, #ff4b2b, #ff416c);
  color: white;
}

.help-button {
  background: linear-gradient(to right, #1fddff, #2193b0);
  color: white;
}

@media (max-width: 768px) {
  .title {
    font-size: 2rem;
  }

  .subtitle {
    font-size: 1rem;
  }

  button {
    padding: 15px 30px;
    font-size: 18px;
  }
}
</style>
