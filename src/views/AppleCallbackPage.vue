<template>
  <div>
    Redirecting...
  </div>
</template>

<script>
import axios from 'axios';

export default {
  mounted() {
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');

    if (!code) {
      console.error('No code found in URL');
      return;
    }

    axios.post(`${import.meta.env.VITE_APP_API_URL}/AppleSignIn/AccessToken`, { code })
      .then(async res => {
        const idToken = res.data.id_token;
        await this.$root.$refs.login.validateTokenWithBackend(idToken, 'apple');
      })
      .catch(err => console.error(err));
  }
}
</script>
