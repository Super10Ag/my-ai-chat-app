<template>
  <div class="profile-page">
    <div class="profile-header">
      <span class="back-btn" @click="$router.push('/moments')">‹</span>
      <span class="profile-title">个人主页</span>
    </div>

    <div class="profile-info">
      <div class="profile-avatar">
        <span v-if="!userAvatar">我</span>
        <img v-else :src="userAvatar" alt="头像" />
      </div>
      <div class="profile-name">{{ userName || '我' }}</div>
      <div class="profile-bio">{{ userBio || '这个人很懒，什么都没写' }}</div>
      <div class="profile-stats">
        <span>动态 {{ posts.length }}</span>
      </div>
    </div>

    <div class="profile-posts">
      <div v-if="posts.length === 0" class="empty-state">
        <span style="font-size:40px;">📝</span>
        <p>还没有发布过动态</p>
      </div>
      <div v-for="post in posts" :key="post.id" class="post-item">
        <div class="post-content">{{ post.content }}</div>
        <div v-if="post.images && post.images.length > 0" class="post-images">
          <img
            v-for="(img, idx) in post.images.slice(0, 4)"
            :key="idx"
            :src="img"
            alt="配图"
            class="post-img"
            @click="previewImage(img)"
          />
          <div v-if="post.images.length > 4" class="post-img-more">+{{ post.images.length - 4 }}</div>
        </div>
        <div class="post-time">{{ post.time }}</div>
      </div>
    </div>

    <div v-if="showPreview" class="preview-overlay" @click="showPreview = false">
      <img :src="previewUrl" alt="预览" class="preview-img" />
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      posts: [],
      userName: '',
      userBio: '',
      userAvatar: '',
      showPreview: false,
      previewUrl: '',
    };
  },
  mounted() {
    this.loadData();
  },
  methods: {
    loadData() {
      const saved = localStorage.getItem('user_profile');
      if (saved) {
        try {
          const data = JSON.parse(saved);
          this.userName = data.name || '';
          this.userBio = data.bio || '';
          this.userAvatar = data.avatar || '';
        } catch (e) {}
      }

      const savedPosts = localStorage.getItem('posts');
      if (savedPosts) {
        try {
          const allPosts = JSON.parse(savedPosts);
          this.posts = allPosts.filter(p => p.name === '我' || p.name === this.userName);
        } catch (e) {
          this.posts = [];
        }
      }
    },
    previewImage(url) {
      this.previewUrl = url;
      this.showPreview = true;
    },
  },
};
</script>

<style scoped>
.profile-page {
  height: 100%;
  background: #f8f8f8;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.profile-header {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  background: #fff;
  border-bottom: 1px solid #e5e5e5;
  flex-shrink: 0;
}
.profile-header .back-btn {
  font-size: 28px;
  cursor: pointer;
  color: #1a1a1a;
  line-height: 1;
  padding: 0 4px;
}
.profile-title {
  flex: 1;
  font-size: 17px;
  font-weight: 600;
  text-align: center;
  color: #1a1a1a;
  margin-right: 28px;
}
.profile-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 30px 20px 20px;
  background: #fff;
  border-bottom: 1px solid #f0f0f0;
}
.profile-avatar {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: #07c160;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 28px;
  font-weight: 600;
  margin-bottom: 12px;
  overflow: hidden;
}
.profile-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.profile-name {
  font-size: 18px;
  font-weight: 600;
  color: #1a1a1a;
}
.profile-bio {
  font-size: 14px;
  color: #999;
  margin-top: 4px;
}
.profile-stats {
  margin-top: 12px;
  font-size: 14px;
  color: #888;
}
.profile-posts {
  flex: 1;
  overflow-y: auto;
  padding: 12px 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.post-item {
  background: #fff;
  border-radius: 12px;
  padding: 14px 16px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.04);
}
.post-content {
  font-size: 15px;
  color: #1a1a1a;
  line-height: 1.6;
  word-break: break-word;
}
.post-images {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 4px;
  margin-top: 10px;
  position: relative;
}
.post-img {
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
  border-radius: 4px;
  cursor: pointer;
}
.post-img-more {
  position: absolute;
  bottom: 4px;
  right: 4px;
  background: rgba(0,0,0,0.6);
  color: #fff;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 13px;
}
.post-time {
  font-size: 12px;
  color: #bbb;
  margin-top: 8px;
}
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 60%;
  color: #999;
}
.empty-state p {
  margin-top: 12px;
  font-size: 16px;
}

.preview-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.9);
  z-index: 999;
  display: flex;
  align-items: center;
  justify-content: center;
}
.preview-img {
  max-width: 90vw;
  max-height: 90vh;
  object-fit: contain;
}
</style>