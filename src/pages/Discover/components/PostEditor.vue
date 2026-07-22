<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal">
      <div class="modal-header">
        <span class="modal-title">发表动态</span>
        <button class="close-btn" @click="$emit('close')">✕</button>
      </div>
      <div class="modal-body">
        <!-- 文字输入 -->
        <textarea
          v-model="content"
          class="content-input"
          placeholder="分享你的想法..."
          rows="4"
          autofocus
        ></textarea>
        
        <!-- 图片预览 -->
        <div v-if="images.length > 0" class="image-preview-list">
          <div v-for="(img, idx) in images" :key="idx" class="image-preview-item">
            <img :src="img" alt="图片预览" />
            <span class="remove-image" @click="removeImage(idx)">✕</span>
          </div>
          <div v-if="images.length < 9" class="add-image-btn" @click="triggerFileInput">
            <span>+</span>
          </div>
        </div>
        <div v-else class="image-upload-area" @click="triggerFileInput">
          <span>📷 添加图片（最多9张）</span>
        </div>
        <input ref="fileInput" type="file" accept="image/*" multiple style="display:none" @change="onFileSelected" />

        <!-- 发布按钮 -->
        <div class="modal-footer">
          <button class="cancel-btn" @click="$emit('close')">取消</button>
          <button class="post-btn" @click="handlePost">发布</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      content: '',
      images: [], // 存储 base64 图片
    };
  },
  methods: {
    triggerFileInput() {
      this.$refs.fileInput?.click();
    },
    onFileSelected(e) {
      const files = Array.from(e.target.files);
      if (this.images.length + files.length > 9) {
        alert('最多只能上传9张图片');
        return;
      }
      files.forEach(file => {
        if (!file.type.startsWith('image/')) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          this.images.push(ev.target.result);
          // 重新排序（保持插入顺序）
        };
        reader.readAsDataURL(file);
      });
      e.target.value = ''; // 清空以便重复选择
    },
    removeImage(idx) {
      this.images.splice(idx, 1);
    },
    handlePost() {
      const text = this.content.trim();
      if (!text && this.images.length === 0) {
        alert('请至少输入文字或选择图片');
        return;
      }
      this.$emit('post', {
        content: text,
        images: this.images,
      });
    }
  }
};
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
  backdrop-filter: blur(2px);
}
.modal {
  background: #fff;
  border-radius: 16px;
  width: 360px;
  max-width: 90vw;
  padding: 20px 24px 24px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.25);
}
.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
.modal-title {
  font-size: 17px;
  font-weight: 600;
  color: #1a1a1a;
}
.close-btn {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: #999;
}
.modal-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.content-input {
  width: 100%;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 15px;
  resize: vertical;
  outline: none;
  font-family: inherit;
  box-sizing: border-box;
  min-height: 100px;
}
.content-input:focus {
  border-color: #07c160;
}
.image-upload-area {
  border: 1px dashed #ddd;
  border-radius: 8px;
  padding: 20px;
  text-align: center;
  color: #888;
  font-size: 14px;
  cursor: pointer;
  transition: border-color 0.2s;
}
.image-upload-area:hover {
  border-color: #07c160;
}
.image-preview-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.image-preview-item {
  position: relative;
  width: 70px;
  height: 70px;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #eee;
}
.image-preview-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.remove-image {
  position: absolute;
  top: -6px;
  right: -6px;
  background: rgba(0,0,0,0.6);
  color: #fff;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  cursor: pointer;
}
.add-image-btn {
  width: 70px;
  height: 70px;
  border: 1px dashed #ddd;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  color: #888;
  cursor: pointer;
}
.modal-footer {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 12px;
}
.modal-footer button {
  padding: 8px 20px;
  border: none;
  border-radius: 20px;
  font-size: 14px;
  cursor: pointer;
}
.cancel-btn {
  background: #f0f0f0;
  color: #555;
}
.post-btn {
  background: #07c160;
  color: #fff;
}
</style>