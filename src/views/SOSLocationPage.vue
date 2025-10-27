<template>
  <div id="map" class="full-screen-map"></div>
</template>

<script>
export default {
  data() {
    return {
      sosLatitude: null,
      sosLongitude: null,
      map: null,
      directionsService: null,
      directionsRenderer: null,
    };
  },
  async mounted() {
    this.sosLatitude = parseFloat(this.$route.query.lat);
    this.sosLongitude = parseFloat(this.$route.query.lng);
    await this.initMap();
  },
  methods: {
    initMap() {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition((position) => {
          const userLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };

          const destinationLocation = {
            lat: this.sosLatitude,
            lng: this.sosLongitude,
          };

          this.map = new google.maps.Map(document.getElementById("map"), {
            zoom: 15,
            center: userLocation,
          });

          this.directionsService = new google.maps.DirectionsService();
          this.directionsRenderer = new google.maps.DirectionsRenderer();
          this.directionsRenderer.setMap(this.map);

          this.calculateRoute(userLocation, destinationLocation);
        });
      }
    },
    calculateRoute(userLocation, destinationLocation) {
      const request = {
        origin: userLocation,
        destination: destinationLocation,
        travelMode: google.maps.TravelMode.WALKING,
      };

      this.directionsService.route(request, (result, status) => {
        if (status === google.maps.DirectionsStatus.OK) {
          this.directionsRenderer.setDirections(result);
        } else {
          console.error("Directions request failed:", status);
        }
      });
    },
  },
};
</script>

<style scoped>
.full-screen-map {
  width: 100vw;
  height: 100vh;
}
</style>
