<template>
  <div class="moment-item">
    <!-- 头部：头像 + 名称 + 时间 -->
    <div class="moment-header-row">
      <div class="avatar">{{ post.avatar || '😊' }}</div>
      <div class="info">
        <div class="name">{{ post.name }}</div>
        <div class="time">{{ post.time }}</div>
      </div>
      <button class="more-btn" @click="$emit('show-more', post)">⋯</button>
    </div>

    <!-- 正文 -->
    <div class="content" v-if="post.content">
      {{ post.content }}
    </div>

    <!-- 位置 -->
    <div class="location" v-if="post.location">
      📍 {{ post.location }}
    </div>

    <!-- 互动数据（点赞头像 + 评论折叠） -->
    <div class="interact-bar">
      <div class="likes" v-if="post.likes > 0">
        <span>❤️</span> {{ post.likes }}
      </div>
      <div class="comments" v-if="post.comments.length > 0" @click="toggleComments">
        💬 {{ post.comments.length }}
      </div>
    </div>

    <!-- 评论列表（折叠） -->
    <div v-if="showComments && post.comments.length > 0" class="comment-list">
      <div v-for="comment in post.comments" :key="comment.id" class="comment-item">
        <span class="comment-author">{{ comment.author }}：</span>
        <span class="comment-content">{{ comment.content }}</span>
      </div>
    </div>

    <!-- 底部互动按钮 -->
    <div class="action-bar">
      <button class="action-btn" @click="showCommentInput = !showCommentInput">💬 评论</button>
      <button class="action-btn like-btn" :class="{ active: post.liked }" @click="$emit('toggle-like', index)">
        {{ post.liked ? '❤️ 取消' : '🤍 点赞' }}
      </button>
    </div>

    <!-- 评论输入框 -->
    <div v-if="showCommentInput" class="comment-input-area">
      <input v-model="commentText" placeholder="写评论..." @keyup.enter="submitComment" />
      <button @click="submitComment">发送</button>
    </div>
  </div>
</template>

<script>
export default {
  props: ['post', 'index'],
  data() {
    return {
      showComments: false,
      showCommentInput: false,
      commentText: '',
    };
  },
  methods: {
    toggleComments() {
      this.showComments = !this.showComments;
    },
    submitComment() {
      if (!this.commentText.trim()) return;
      this.$emit('add-comment', this.index, this.commentText.trim());
      this.commentText = '';
      this.showCommentInput = false;
      this.showComments = true;
    },
  },
};
</script>

<style scoped>
.moment-item {
  padding: 16px 0;
  border-bottom: 1px solid #f0f0f0;
}
.moment-header-row {
  display: flex;
  align-items: center;
  gap: 12px;
}
.moment-header-row .avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #e8f0fe;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  flex-shrink: 0;
}
.moment-header-row .info {
  flex: 1;
}
.moment-header-row .name {
  font-size: 15px;
  font-weight: 600;
  color: #1a1a1a;
}
.moment-header-row .time {
  font-size: 12px;
  color: #999;
  margin-top: 2px;
}
.more-btn {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: #999;
}
.content {
  font-size: 15px;
  color: #1a1a1a;
  margin-top: 8px;
  line-height: 1.6;
}
.location {
  font-size: 13px;
  color: #999;
  margin-top: 6px;
}
.interact-bar {
  display: flex;
  gap: 16px;
  margin-top: 10px;
  font-size: 13px;
  color: #888;
}
.interact-bar .likes { color: #ff3b30; }
.interact-bar .comments { cursor: pointer; }
.comment-list {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid #f5f5f5;
}
.comment-item {
  font-size: 14px;
  color: #1a1a1a;
  padding: 4px 0;
  line-height: 1.5;
}
.comment-author { font-weight: 500; color: #07c160; }
.action-bar {
  display: flex;
  gap: 20px;
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid #f0f0f0;
}
.action-btn {
  background: none;
  border: none;
  font-size: 14px;
  color: #888;
  cursor: pointer;
}
.like-btn.active { color: #ff3b30; }
.comment-input-area {
  display: flex;
  gap: 8px;
  margin-top: 10px;
}
.comment-input-area input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 16px;
  font-size: 14px;
  outline: none;
}
.comment-input-area button {
  padding: 0 16px;
  border: none;
  border-radius: 16px;
  background: #07c160;
  color: #fff;
  font-size: 14px;
  cursor: pointer;
}
</style>