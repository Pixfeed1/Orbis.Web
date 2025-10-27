<template>
    <div>
      <h2>Connexion en cours...</h2>
    </div>
  </template>
  
  <script>
  export default {
    async mounted() {
      const query = new URLSearchParams(window.location.search);
      const code = query.get('code');
  
      if (code) {
        try {
          // Envoie le code d'autorisation au backend
          const response = await fetch('https://ton-backend.com/api/auth/apple/callback', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ code }),
          });
  
          if (!response.ok) {
            throw new Error('Erreur lors de l’échange du code d\'autorisation');
          }
  
          const data = await response.json();
          
          // Gère la connexion dans ton application, par exemple en stockant le token
          localStorage.setItem('accessToken', data.accessToken);
  
          // Redirige l'utilisateur vers la page d'accueil ou une autre page après la connexion
          this.$router.push('/dashboard');
        } catch (error) {
          console.error('Erreur lors de la connexion avec Apple:', error);
          // Gérer l'erreur, par exemple afficher un message ou rediriger l'utilisateur
        }
      } else {
        console.error('Aucun code d\'autorisation trouvé dans l\'URL');
        // Gérer le cas où le code d'autorisation est manquant
      }
    },
  };
  </script>
  