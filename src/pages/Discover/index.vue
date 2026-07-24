<template>
  <div class="discover-page">
    <div class="header">发现</div>
    <div class="list-group">
      <div class="list-item" @click="goToMoments">
        <span class="item-icon">📱</span>
        <span class="item-label">朋友圈</span>
        <span class="item-arrow">›</span>
      </div>
      <div class="list-item" @click="goToAlbum">
        <span class="item-icon">🖼️</span>
        <span class="item-label">我的相册</span>
        <span class="item-arrow">›</span>
      </div>
      <div class="list-item" @click="goToFavorites">
        <span class="item-icon">⭐</span>
        <span class="item-label">我的收藏</span>
        <span class="item-badge" v-if="favorites.length > 0">{{ favorites.length }}</span>
        <span class="item-arrow">›</span>
      </div>
    </div>

    <!-- 收藏弹窗 -->
    <div v-if="showFavorites" class="modal-overlay" @click="showFavorites = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <span class="modal-title">⭐ 我的收藏</span>
          <span class="modal-close" @click="showFavorites = false">✕</span>
          <span class="modal-clear" v-if="favorites.length > 0" @click="clearAllFavorites">清空</span>
        </div>
        <div class="modal-body">
          <div v-if="favorites.length === 0" class="empty-state">
            <span style="font-size:40px;">📭</span>
            <p>还没有收藏</p>
            <p style="font-size:12px;color:#bbb;">在聊天中长按消息 → 收藏</p>
          </div>
          <div v-else class="fav-list">
            <div v-for="(item, idx) in favorites" :key="idx" class="fav-item">
              <div class="fav-header">
                <span class="fav-from">💬 {{ item.from || '未知' }}</span>
                <span class="fav-time">{{ item.collectedAt || '刚刚' }}</span>
              </div>
              <div class="fav-content">{{ item.content }}</div>
              <div class="fav-delete-btn" @click.stop="removeFavorite(idx)">删除</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      favorites: [],
      showFavorites: false,
    };
  },
  mounted() {
    this.loadFavorites();
    window.addEventListener('storage', this.loadFavorites);
  },
  beforeDestroy() {
    window.removeEventListener('storage', this.loadFavorites);
  },
  methods: {
    loadFavorites() {
      try {
        const data = localStorage.getItem('favorites');
        this.favorites = data ? JSON.parse(data) : [];
      } catch (e) {
        this.favorites = [];
      }
    },
    removeFavorite(idx) {
      if (confirm('确定删除这条收藏吗？')) {
        this.favorites.splice(idx, 1);
        localStorage.setItem('favorites', JSON.stringify(this.favorites));
        this.loadFavorites();
      }
    },
    clearAllFavorites() {
      if (this.favorites.length === 0) return;
      if (confirm('确定清空所有收藏吗？')) {
        localStorage.setItem('favorites', JSON.stringify([]));
        this.loadFavorites();
      }
    },
    goToMoments() {
      this.$router.push('/moments');
    },
    goToAlbum() {
      this.$router.push('/album');
    },
    goToFavorites() {
      this.showFavorites = true;
    },
  },
};
</script>

<style scoped>
.discover-page {
  height: 100%;
  background: #f8f8f8;
  padding: 12px 0;
}
.header {
  padding: 0 16px 12px 16px;
  font-size: 20px;
  font-weight: 600;
  color: #1a1a1a;
}
.list-group {
  background: #ffffff;
  margin: 0 0 12px 0;
  border-top: 0.5px solid #e0e0e0;
  border-bottom: 0.5px solid #e0e0e0;
}
.list-item {
  display: flex;
  align-items: center;
  padding: 14px 16px;
  border-bottom: 0.5px solid #f0f0f0;
  cursor: pointer;
  transition: background 0.1s;
  background: #ffffff;
}
.list-item:last-child {
  border-bottom: none;
}
.list-item:active {
  background: #f0f0f0;
}
.item-icon {
  font-size: 22px;
  margin-right: 14px;
  width: 30px;
  text-align: center;
}
.item-label {
  flex: 1;
  font-size: 16px;
  color: #1a1a1a;
}
.item-badge {
  background: #ff3b30;
  color: #fff;
  font-size: 11px;
  font-weight: 600;
  padding: 1px 8px;
  border-radius: 12px;
  margin-right: 8px;
  min-width: 18px;
  text-align: center;
}
.item-arrow {
  color: #ccc;
  font-size: 18px;
  font-weight: 300;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}
.modal-content {
  background: #fff;
  border-radius: 16px;
  width: 100%;
  max-width: 420px;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}
.modal-header {
  display: flex;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
  flex-shrink: 0;
}
.modal-title {
  flex: 1;
  font-size: 17px;
  font-weight: 600;
  color: #1a1a1a;
}
.modal-close {
  font-size: 20px;
  color: #999;
  cursor: pointer;
  padding: 0 4px;
}
.modal-clear {
  font-size: 14px;
  color: #ff6b6b;
  cursor: pointer;
  margin-right: 12px;
}
.modal-body {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
}
.empty-state {
  text-align: center;
  padding: 40px 0;
  color: #999;
  line-height: 2;
}
.fav-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.fav-item {
  background: #f8f8f8;
  border-radius: 10px;
  padding: 12px 14px;
  border-left: 4px solid #ffc107;
}
.fav-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}
.fav-from {
  font-size: 13px;
  font-weight: 500;
  color: #07c160;
}
.fav-time {
  font-size: 11px;
  color: #bbb;
}
.fav-content {
  font-size: 14px;
  color: #1a1a1a;
  line-height: 1.6;
  word-break: break-word;
}
.fav-delete-btn {
  margin-top: 8px;
  text-align: right;
  font-size: 12px;
  color: #ff6b6b;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  display: inline-block;
  float: right;
}
.fav-delete-btn:active {
  background: rgba(255, 107, 107, 0.1);
}
.fav-item::after {
  content: '';
  display: table;
  clear: both;
}
</style>