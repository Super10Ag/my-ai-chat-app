<template>
  <div class="emoji-picker-container">
    <!-- 表情包管理栏 -->
    <div class="emoji-manage-bar">
      <div class="emoji-tabs">
        <span class="tab active">自定义表情</span>
      </div>
      <button class="add-emoji-btn" @click="triggerAddEmoji" title="添加表情">＋</button>
      <input ref="fileInput" type="file" accept="image/*" style="display:none" @change="onFileSelected" />
    </div>

    <!-- 表情列表 -->
    <div class="emoji-grid" v-if="customEmojis.length > 0">
      <div
        v-for="(emoji, idx) in customEmojis"
        :key="idx"
        class="emoji-item"
        @click="selectEmoji(emoji)"
        @contextmenu.prevent="removeEmoji(idx)"
      >
        <img :src="emoji" alt="自定义表情" />
        <span class="emoji-delete" @click.stop="removeEmoji(idx)">✕</span>
      </div>
    </div>
    <div v-else class="emoji-empty">
      <span>😊</span>
      <p>还没有自定义表情</p>
      <p class="sub">点击「＋」添加</p>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      customEmojis: [],
    };
  },
  mounted() {
    this.loadEmojis();
  },
  methods: {
    loadEmojis() {
      const saved = localStorage.getItem('custom_emojis');
      if (saved) {
        try {
          this.customEmojis = JSON.parse(saved);
        } catch (e) {
          this.customEmojis = [];
        }
      }
    },
    saveEmojis() {
      localStorage.setItem('custom_emojis', JSON.stringify(this.customEmojis));
    },
    triggerAddEmoji() {
      this.$refs.fileInput?.click();
    },
    onFileSelected(e) {
      const file = e.target.files[0];
      if (!file) return;
      if (!file.type.startsWith('image/')) {
        alert('请选择图片文件');
        return;
      }
      // 压缩图片
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const maxSize = 200;
          let w = img.width, h = img.height;
          if (w > maxSize || h > maxSize) {
            const ratio = Math.min(maxSize / w, maxSize / h);
            w = Math.round(w * ratio);
            h = Math.round(h * ratio);
          }
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = canvas.toDataURL('image/png');
          this.customEmojis.push(dataUrl);
          this.saveEmojis();
          alert('✅ 表情已添加');
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    },
    selectEmoji(emoji) {
      this.$emit('select', emoji);
    },
    removeEmoji(idx) {
      if (confirm('确定删除这个表情吗？')) {
        this.customEmojis.splice(idx, 1);
        this.saveEmojis();
      }
    },
  },
};
</script>

<style scoped>
.emoji-picker-container {
  background: #fff;
  border-top: 1px solid #ddd;
  border-bottom: 1px solid #ddd;
  max-height: 200px;
  display: flex;
  flex-direction: column;
}
.emoji-manage-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 12px;
  border-bottom: 1px solid #f0f0f0;
  flex-shrink: 0;
}
.emoji-tabs .tab {
  font-size: 13px;
  color: #07c160;
  font-weight: 500;
}
.add-emoji-btn {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: #07c160;
  padding: 0 6px;
}
.emoji-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 8px 12px;
  overflow-y: auto;
  flex: 1;
  align-content: flex-start;
}
.emoji-item {
  position: relative;
  width: 48px;
  height: 48px;
  border-radius: 6px;
  border: 1px solid #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: border-color 0.2s;
  background: #fafafa;
}
.emoji-item:hover {
  border-color: #07c160;
}
.emoji-item img {
  max-width: 40px;
  max-height: 40px;
  object-fit: contain;
}
.emoji-delete {
  position: absolute;
  top: -6px;
  right: -6px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #ff4d4f;
  color: #fff;
  font-size: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  opacity: 0;
  transition: opacity 0.2s;
}
.emoji-item:hover .emoji-delete {
  opacity: 1;
}
.emoji-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  color: #999;
  padding: 16px 0;
}
.emoji-empty span {
  font-size: 28px;
}
.emoji-empty p {
  font-size: 13px;
  margin-top: 4px;
}
.emoji-empty .sub {
  font-size: 12px;
  color: #bbb;
}
</style>