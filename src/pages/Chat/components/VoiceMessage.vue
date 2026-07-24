<template>
  <div class="voice-message" @click="togglePlay">
    <span class="voice-icon">🎤</span>
    <div class="voice-wave">
      <span v-for="n in 10" :key="n" class="wave-bar" :style="{ height: barHeights[n-1] + 'px' }"></span>
    </div>
    <span class="voice-duration">{{ duration }}″</span>
    <span class="voice-status">{{ isPlaying ? '● 播放中' : '' }}</span>
  </div>
</template>

<script>
export default {
  props: {
    duration: {
      type: Number,
      default: 5,
    },
  },
  data() {
    return {
      isPlaying: false,
      barHeights: [],
    };
  },
  mounted() {
    // 生成随机波形高度
    this.barHeights = Array.from({ length: 10 }, () => Math.floor(Math.random() * 20) + 6);
  },
  methods: {
    togglePlay() {
      this.isPlaying = !this.isPlaying;
      if (this.isPlaying) {
        setTimeout(() => {
          this.isPlaying = false;
        }, this.duration * 1000);
      }
    },
  },
};
</script>

<style scoped>
.voice-message {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: #f0f0f0;
  border-radius: 12px;
  cursor: pointer;
  min-width: 100px;
  transition: background 0.2s;
}
.voice-message:hover {
  background: #e5e5e5;
}
.voice-icon {
  font-size: 16px;
}
.voice-wave {
  display: flex;
  align-items: center;
  gap: 2px;
  height: 24px;
}
.wave-bar {
  width: 3px;
  background: #07c160;
  border-radius: 2px;
  animation: wave 0.8s ease-in-out infinite alternate;
}
.wave-bar:nth-child(1) { animation-delay: 0.0s; }
.wave-bar:nth-child(2) { animation-delay: 0.1s; }
.wave-bar:nth-child(3) { animation-delay: 0.2s; }
.wave-bar:nth-child(4) { animation-delay: 0.3s; }
.wave-bar:nth-child(5) { animation-delay: 0.4s; }
.wave-bar:nth-child(6) { animation-delay: 0.3s; }
.wave-bar:nth-child(7) { animation-delay: 0.2s; }
.wave-bar:nth-child(8) { animation-delay: 0.1s; }
.wave-bar:nth-child(9) { animation-delay: 0.0s; }
.wave-bar:nth-child(10) { animation-delay: 0.1s; }

@keyframes wave {
  0% { height: 4px; }
  100% { height: 20px; }
}
.voice-duration {
  font-size: 12px;
  color: #888;
  min-width: 24px;
}
.voice-status {
  font-size: 11px;
  color: #07c160;
  animation: blink 0.8s infinite;
}
@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0; }
}
</style>