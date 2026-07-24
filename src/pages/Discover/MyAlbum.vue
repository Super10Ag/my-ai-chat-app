<template>
  <div class="album-page">
    <!-- 顶部导航 -->
    <div class="album-header">
      <span class="back-btn" @click="$router.push('/discover')">‹</span>
      <span class="album-title">我的相册</span>
    </div>

    <!-- 统计 -->
    <div class="album-stats" v-if="posts.length > 0">
      共 {{ totalPhotos }} 张照片 · {{ posts.length }} 条动态
    </div>

    <!-- 图片网格 -->
    <div class="album-grid" v-if="allPhotos.length > 0">
      <div
        v-for="(photo, idx) in allPhotos"
        :key="idx"
        class="photo-item"
        @click="openPhoto(photo)"
      >
        <img :src="photo.url" alt="照片" loading="lazy" />
        <div class="photo-overlay" v-if="photo.count > 1">
          <span>+{{ photo.count - 1 }}</span>
        </div>
      </div>
    </div>

    <!-- 空状态 -->
    <div v-else class="empty-state">
      <span style="font-size:48px;">🖼️</span>
      <p>还没有照片</p>
      <p class="sub">去朋友圈发布带图片的动态吧</p>
    </div>

    <!-- 图片预览弹窗 -->
    <div v-if="showPreview" class="preview-overlay" @click="closePreview">
      <div class="preview-content" @click.stop>
        <img :src="previewUrl" alt="预览" />
        <div class="preview-info" v-if="previewPost">
          <div class="preview-text">{{ previewPost.content }}</div>
          <div class="preview-time">{{ previewPost.time }}</div>
        </div>
        <button class="preview-close" @click="closePreview">✕</button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      posts: [],
      showPreview: false,
      previewUrl: '',
      previewPost: null,
    };
  },
  computed: {
    allPhotos() {
      const photos = [];
      this.posts.forEach(post => {
        if (post.images && post.images.length > 0) {
          post.images.forEach((img, idx) => {
            photos.push({
              url: img,
              post: post,
              count: post.images.length - idx,
            });
          });
        }
      });
      return photos;
    },
    totalPhotos() {
      return this.allPhotos.length;
    },
  },
  mounted() {
    this.loadPosts();
  },
  methods: {
    loadPosts() {
      const saved = localStorage.getItem('posts');
      if (saved) {
        try {
          this.posts = JSON.parse(saved);
          this.posts = this.posts.filter(p => p.name === '我');
        } catch (e) {
          this.posts = [];
        }
      }
    },
    openPhoto(photo) {
      this.previewUrl = photo.url;
      this.previewPost = photo.post;
      this.showPreview = true;
    },
    closePreview() {
      this.showPreview = false;
    },
  },
};
</script>

<style scoped>
.album-page {
  height: 100%;
  background: #f8f8f8;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.album-header {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  background: #fff;
  border-bottom: 1px solid #e5e5e5;
  flex-shrink: 0;
}
.album-header .back-btn {
  font-size: 28px;
  cursor: pointer;
  color: #1a1a1a;
  line-height: 1;
  padding: 0 4px;
}
.album-title {
  flex: 1;
  font-size: 17px;
  font-weight: 600;
  text-align: center;
  color: #1a1a1a;
  margin-right: 28px;
}
.album-stats {
  padding: 10px 16px;
  font-size: 13px;
  color: #999;
  background: #fff;
  border-bottom: 1px solid #f0f0f0;
  flex-shrink: 0;
}
.album-grid {
  flex: 1;
  overflow-y: auto;
  padding: 4px;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 4px;
  background: #f8f8f8;
}
.photo-item {
  position: relative;
  aspect-ratio: 1;
  overflow: hidden;
  cursor: pointer;
  background: #eee;
}
.photo-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.2s;
}
.photo-item:active img {
  transform: scale(0.95);
}
.photo-overlay {
  position: absolute;
  bottom: 0;
  right: 0;
  padding: 2px 6px;
  background: rgba(0,0,0,0.6);
  color: #fff;
  font-size: 11px;
  border-radius: 3px 0 0 0;
}
.empty-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #999;
  padding: 40px 0;
}
.empty-state p {
  margin-top: 12px;
  font-size: 16px;
}
.empty-state .sub {
  font-size: 13px;
  color: #bbb;
  margin-top: 4px;
}

/* ===== 预览弹窗 ===== */
.preview-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.9);
  z-index: 999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}
.preview-content {
  position: relative;
  max-width: 90vw;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.preview-content img {
  max-width: 100%;
  max-height: 70vh;
  border-radius: 8px;
  object-fit: contain;
}
.preview-info {
  width: 100%;
  padding: 12px 0;
  color: #fff;
  text-align: left;
}
.preview-text {
  font-size: 14px;
  line-height: 1.5;
  color: #ddd;
}
.preview-time {
  font-size: 12px;
  color: #888;
  margin-top: 4px;
}
.preview-close {
  position: absolute;
  top: -40px;
  right: 0;
  background: none;
  border: none;
  font-size: 28px;
  color: #fff;
  cursor: pointer;
  padding: 4px 8px;
}
</style>