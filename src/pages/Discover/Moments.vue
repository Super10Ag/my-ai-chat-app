<template>
  <div class="moments-container">
    <!-- 顶部导航 + 封面 -->
    <MomentHeader @publish="openEditor('image')" @goProfile="goToProfile" />

    <!-- 动态列表 -->
    <div class="moments-list" ref="listRef">
      <MomentItem
        v-for="(post, index) in posts"
        :key="post.id"
        :post="post"
        :index="index"
        @toggle-like="toggleLike"
        @add-comment="addComment"
        @show-more="showMoreActions"
      />
      <div v-if="posts.length === 0" class="empty-state">
        <span style="font-size:48px;">📭</span>
        <p>还没有动态</p>
        <p class="sub">点击右上角相机发布</p>
      </div>
    </div>

    <!-- 发布编辑器 -->
    <PostEditor
      v-if="showEditor"
      :mode="editorMode"
      @close="showEditor = false"
      @post="handlePost"
    />

    <!-- 更多操作菜单 -->
    <MomentActionSheet
      v-if="showActionSheet"
      :post="selectedPost"
      @close="showActionSheet = false"
      @copy="handleCopy"
      @favorite="handleFavorite"
    />
  </div>
</template>

<script>
import MomentHeader from './components/MomentHeader.vue'
import MomentItem from './components/MomentItem.vue'
import MomentActionSheet from './components/MomentActionSheet.vue'
import PostEditor from './components/PostEditor.vue'

export default {
  components: { MomentHeader, MomentItem, MomentActionSheet, PostEditor },
  data() {
    return {
      posts: [],
      showEditor: false,
      editorMode: 'image',
      showActionSheet: false,
      selectedPost: null,
    };
  },
  mounted() {
    this.loadPosts();
  },
  methods: {
    loadPosts() {
      const saved = localStorage.getItem('posts');
      if (saved) {
        try { this.posts = JSON.parse(saved); } catch (e) { this.posts = []; }
      }
      if (!this.posts.length) {
        this.posts = [
          {
            id: 1,
            avatar: '🤖',
            name: 'AI助手',
            content: '今天学习了 Vue 3 的新特性！',
            images: [],
            location: '成都·软件园',
            time: '2小时前',
            likes: 3,
            liked: false,
            comments: []
          },
          {
            id: 2,
            avatar: '🌙',
            name: '迟谕',
            content: '今晚月色真美。',
            images: [],
            location: '成都·兴隆湖',
            time: '5小时前',
            likes: 5,
            liked: false,
            comments: []
          }
        ];
        this.savePosts();
      }
    },
    savePosts() {
      localStorage.setItem('posts', JSON.stringify(this.posts));
    },
    goToProfile() {
      this.$router.push('/profile');
    },
    openEditor(mode) {
      this.editorMode = mode;
      this.showEditor = true;
    },
    handlePost(data) {
      if (!data.content.trim()) return;
      const newPost = {
        id: Date.now(),
        avatar: '😊',
        name: '我',
        content: data.content.trim(),
        images: data.images || [],
        location: '',
        time: '刚刚',
        likes: 0,
        liked: false,
        comments: []
      };
      this.posts.unshift(newPost);
      this.savePosts();
      this.showEditor = false;
    },
    toggleLike(index) {
      const post = this.posts[index];
      if (!post) return;
      post.liked = !post.liked;
      post.likes += post.liked ? 1 : -1;
      this.savePosts();
    },
    addComment(index, content) {
      if (!content.trim()) return;
      const post = this.posts[index];
      if (!post) return;
      post.comments.push({ id: Date.now(), author: '我', content: content.trim() });
      this.savePosts();
    },
    showMoreActions(post) {
      this.selectedPost = post;
      this.showActionSheet = true;
    },
    handleCopy() {
      if (this.selectedPost) {
        navigator.clipboard?.writeText(this.selectedPost.content);
        alert('已复制');
      }
      this.showActionSheet = false;
    },
    handleFavorite() {
      if (this.selectedPost) {
        const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
        favorites.push({
          content: this.selectedPost.content,
          from: this.selectedPost.name,
          collectedAt: new Date().toLocaleString()
        });
        localStorage.setItem('favorites', JSON.stringify(favorites));
        alert('已收藏');
      }
      this.showActionSheet = false;
    }
  },
};
</script>

<style scoped>
.moments-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #fff;
  overflow: hidden;
}
.moments-list {
  flex: 1;
  overflow-y: auto;
  padding: 0 16px;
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
.empty-state .sub {
  font-size: 13px;
  color: #bbb;
  margin-top: 4px;
}
</style>