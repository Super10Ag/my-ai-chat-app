<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal">
      <div class="modal-header">
        <span class="modal-title">发布动态</span>
        <button class="close-btn" @click="$emit('close')">✕</button>
      </div>
      <textarea
        v-model="content"
        class="content-input"
        placeholder="分享你的想法..."
        rows="6"
        autofocus
      ></textarea>
      <div class="modal-footer">
        <button class="cancel-btn" @click="$emit('close')">取消</button>
        <button class="post-btn" @click="handlePost">发布</button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      content: '',
    };
  },
  methods: {
    handlePost() {
      if (!this.content.trim()) {
        alert('内容不能为空');
        return;
      }
      this.$emit('post', this.content.trim());
      this.content = '';
    },
  },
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
}
.content-input:focus {
  border-color: #07c160;
}
.modal-footer {
  display: flex;
  gap: 12px;
  margin-top: 16px;
  justify-content: flex-end;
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