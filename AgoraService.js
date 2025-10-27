import AgoraRTC from "agora-rtc-sdk-ng";
import axios from "axios";

class AgoraService {
  constructor() {
    this.client = AgoraRTC.createClient({ mode: "rtc", codec: "vp8" });
    this.localAudioTrack = null;
  }

  async getToken(channelName, uid) {
  const response = await axios.get(
    `https://orbis-api-web.azurewebsites.net/api/v1/agora/token`,
    {
      params: {
        channelName,
        uid
      }
    }
  );
  return response.data.token;
}

  async joinChannel(appId, channelName, token, userId) {
    await this.client.join(appId, channelName, token, userId);
    this.localAudioTrack = await AgoraRTC.createMicrophoneAudioTrack();
    await this.client.publish([this.localAudioTrack]);
  }

  leaveChannel() {
    if (this.localAudioTrack) {
      this.localAudioTrack.stop();
      this.localAudioTrack.close();
    }
    this.client.leave();
  }

  onUserJoined(callback) {
    this.client.on("user-published", async (user, mediaType) => {
      await this.client.subscribe(user, mediaType);
      if (mediaType === "audio") {
        user.audioTrack.play();
      }
      callback(user);
    });
  }

  onUserLeft(callback) {
    this.client.on("user-unpublished", callback);
  }
}

export default new AgoraService();
