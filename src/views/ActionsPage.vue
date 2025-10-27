<template>
  <div class="actions-page" :class="{ dark: isDarkMode }">
    <div class="scroll-view">
      <div class="frame" v-for="(item, index) in items" :key="index">
        <div class="content">
          <label class="title" :style="{ color: item.textColor }">{{ item.title }}</label>
          <div class="buttons">
            <template v-for="(button, bIndex) in item.buttons" :key="bIndex">
              <img
                v-if="button.src"
                :src="button.src"
                class="icon edit-icon"
                @click="button.handler"
              />
            </template>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import joinImage from '@/images/join.png';
import editImage from '@/images/ic_edit.png';
import likeImage from '@/images/like.png';
import donationImage from '@/images/donation.png';
import cleanedImage from '@/images/cleaned.png';
import sosImage from '@/images/sosicon.png';
import goneImage from '@/images/goneicon.png';
import talkImage from '@/images/talkicon.png';

export default {
  data() {
    return {
      items: [
      {
          title: "Urgent",
          textColor: "#ec1c0c",
          buttons: [
          { src: sosImage, handler: this.sosClicked },
          { src: goneImage, handler: this.goneClicked },
          { src: talkImage, handler: this.talkClicked },
          ],
        },
        {
          title: "Activities",
          textColor: "#fdb213",
          buttons: [
            { src: joinImage, handler: this.activitiesJoinedClicked },
            { src: editImage, handler: this.activitiesPublishedClicked },
            { src: likeImage, handler: this.activitiesLikedClicked },
          ],
        },
        {
          title: "Clean",
          textColor: "#34CF1D",
          buttons: [
            { src: cleanedImage, handler: this.cleanedClicked },
            { src: editImage, handler: this.cleanPublishedClicked },
            { src: likeImage, handler: this.cleanLikedClicked },
          ],
        },
        {
          title: "Charities",
          textColor: "#DD3CD6",
          buttons: [
            { src: donationImage, handler: this.gaveClicked },
            { src: editImage, handler: this.charitiesPublishedClicked },
            { src: likeImage, handler: this.charitiesLikedClicked },
          ],
        },
      ],
    };
  },
  methods: {
    sosClicked() {
      this.$router.push('/mysos');
    },
    goneClicked() {
      this.$router.push('/mygone');
    },
    talkClicked() {
      this.$router.push('/mytalk');
    },
    activitiesJoinedClicked() {
      this.$router.push('/activitiesjoined');
    },
    activitiesPublishedClicked() {
      this.$router.push('/activitiespublished');
    },
    activitiesLikedClicked() {
      this.$router.push('/activitiesliked');
    },
    cleanPublishedClicked() {
      this.$router.push('/cleanpublished');
    },
    cleanLikedClicked() {
      this.$router.push('/cleanliked');
    },
    charitiesPublishedClicked() {
      this.$router.push('/charitiespublished');
    },
    charitiesLikedClicked() {
      this.$router.push('/charitiesliked');
    },
    gaveClicked() {
      this.$router.push('/gave');
    },
    cleanedClicked() {
      this.$router.push('/cleaned');
    },
  },
};
</script>

<style scoped>
.actions-page {
  background-color: #f7f7f7;
  transition: background-color 0.3s ease;
  padding: 20px;
}

.actions-page.dark {
  background-color: #1e1e1e;
}

.frame {
  margin: 15px;
  padding: 20px;
  border: 1px solid #be33ff;
  border-radius: 15px;
  background: linear-gradient(to right, #ffffff, #f0f0f0);
  display: flex;
  flex-direction: column;
  align-items: center;
  box-shadow: 0px 4px 10px rgba(0, 0, 0, 0.1);
}

.content {
  text-align: center;
}

.title {
  font-size: 22px;
  font-weight: bold;
  margin-bottom: 15px;
}

.buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
}

.icon {
  width: 60px;
  height: 60px;
  cursor: pointer;
  transition: transform 0.3s ease;
}

.icon:hover {
  transform: scale(1.1);
}

.edit-icon {
  background-color: #ffffff;
  padding: 10px;
  border-radius: 50%;
  box-shadow: 0px 2px 5px rgba(0, 0, 0, 0.2);
}

.like-icon {
  background-color: #ffffff;
  padding: 10px;
  border-radius: 50%;
  box-shadow: 0px 2px 5px rgba(0, 0, 0, 0.2);
}
</style>
