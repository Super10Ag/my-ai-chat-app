<template>
  <div class="moment-header">
    <!-- 封面图 -->
    <div class="cover-area" @click="changeCover">
      <img v-if="coverImage" :src="coverImage" alt="封面" />
      <div v-else class="cover-placeholder">点击更换封面</div>
      
      <!-- 头像（右下角） -->
      <div class="avatar-overlay" @click.stop="$emit('goProfile')">
        <div class="profile-avatar">
          <span v-if="!userAvatar">我</span>
          <img v-else :src="userAvatar" alt="头像" />
        </div>
        <span class="profile-name">{{ userName || '我' }}</span>
      </div>
    </div>

    <!-- 导航栏 -->
    <div class="nav-bar">
      <button class="back-btn" @click="$router.push('/discover')">‹</button>
      <span class="nav-title">朋友圈</span>
      <button class="publish-btn" @click="$emit('publish')">
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#fff" stroke-width="2">
          <rect x="2" y="2" width="20" height="20" rx="2" />
          <circle cx="12" cy="12" r="2" />
        </svg>
      </button>
    </div>

    <input ref="fileInput" type="file" accept="image/*" style="display:none" @change="onCoverSelected" />
  </div>
</template>

<script>
export default {
  data() {
    return {
      coverImage: '',
      userAvatar: '',
      userName: '',
    };
  },
  mounted() {
    const savedCover = localStorage.getItem('moment_cover');
    if (savedCover) this.coverImage = savedCover;
    this.loadUserData();
  },
  methods: {
    changeCover() {
      this.$refs.fileInput?.click();
    },
    onCoverSelected(e) {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        this.coverImage = ev.target.result;
        localStorage.setItem('moment_cover', ev.target.result);
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    },
    loadUserData() {
      const saved = localStorage.getItem('user_profile');
      if (saved) {
        try {
          const data = JSON.parse(saved);
          this.userName = data.name || '';
          this.userAvatar = data.avatar || '';
        } catch (e) {}
      }
    },
  },
};
</script>

<style scoped>
.moment-header {
  position: relative;
  width: 100%;
  height: 220px;
  flex-shrink: 0;
  background: #ccc;
}
.cover-area {
  width: 100%;
  height: 100%;
  overflow: hidden;
  position: relative;
  cursor: pointer;
}
.cover-area img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.cover-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 16px;
  background: #a0a0a0;
}

/* ===== 头像（右下角） ===== */
.avatar-overlay {
  position: absolute;
  bottom: 16px;
  right: 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
  z-index: 5;
}
.profile-avatar {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: rgba(255,255,255,0.9);
  border: 3px solid rgba(255,255,255,0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #07c160;
  font-size: 22px;
  font-weight: 600;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0,0,0,0.2);
}
.profile-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.profile-name {
  font-size: 13px;
  color: #fff;
  font-weight: 500;
  margin-top: 4px;
  text-shadow: 0 1px 6px rgba(0,0,0,0.5);
}

/* ===== 导航栏 ===== */
.nav-bar {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: transparent;
  z-index: 10;
}
.back-btn {
  background: none;
  border: none;
  font-size: 28px;
  cursor: pointer;
  color: #fff;
  text-shadow: 0 1px 4px rgba(0,0,0,0.3);
  padding: 0 4px;
}
.nav-title {
  font-size: 17px;
  font-weight: 600;
  color: #fff;
  text-shadow: 0 1px 4px rgba(0,0,0,0.3);
}
.publish-btn {
  background: none;
  border: none;
  cursor: pointer;
  color: #fff;
  padding: 4px;
  text-shadow: 0 1px 4px rgba(0,0,0,0.3);
}
</style>