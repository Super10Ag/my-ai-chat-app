<template>
  <div class="post-item">
    <!-- 头部：头像 + 作者 + 时间 -->
    <div class="post-header">
      <div class="avatar">{{ post.avatar || '😊' }}</div>
      <div class="info">
        <div class="name">{{ post.author }}</div>
        <div class="time">{{ post.time }}</div>
      </div>
    </div>

    <!-- 内容 -->
    <div class="post-content">{{ post.content }}</div>

    <!-- 底部：点赞 + 评论 -->
    <div class="post-footer">
      <button class="action-btn like-btn" :class="{ active: post.liked }" @click="$emit('toggle-like', index)">
        <span>{{ post.liked ? '❤️' : '🤍' }}</span>
        {{ post.likes > 0 ? post.likes : '' }}
      </button>
      <button class="action-btn comment-btn" @click="showCommentInput = !showCommentInput">
        <span>💬</span>
        {{ post.comments.length > 0 ? post.comments.length : '' }}
      </button>
    </div>

    <!-- 评论列表 -->
    <div v-if="post.comments.length > 0" class="comment-list">
      <div v-for="comment in post.comments" :key="comment.id" class="comment-item">
        <span class="comment-author">{{ comment.author }}：</span>
        <span class="comment-content">{{ comment.content }}</span>
      </div>
    </div>

    <!-- 评论输入框 -->
    <div v-if="showCommentInput" class="comment-input-area">
      <input
        v-model="commentText"
        class="comment-input"
        placeholder="写评论..."
        @keyup.enter="submitComment"
      />
      <button class="comment-send-btn" @click="submitComment">发送</button>
    </div>
  </div>
</template>

<script>
export default {
  props: ['post', 'index'],
  data() {
    return {
      showCommentInput: false,
      commentText: '',
    };
  },
  methods: {
    submitComment() {
      if (!this.commentText.trim()) return;
      this.$emit('add-comment', this.index, this.commentText.trim());
      this.commentText = '';
      this.showCommentInput = false;
    },
  },
};
</script>

<style scoped>
.post-item {
  background: #ffffff;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
}
.post-header {
  display: flex;
  align-items: center;
  gap: 12px;
}
.post-header .avatar {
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
.post-header .info {
  flex: 1;
}
.post-header .name {
  font-size: 15px;
  font-weight: 500;
  color: #1a1a1a;
}
.post-header .time {
  font-size: 12px;
  color: #999;
  margin-top: 2px;
}
.post-content {
  margin-top: 10px;
  font-size: 15px;
  color: #1a1a1a;
  line-height: 1.6;
  word-break: break-word;
}
.post-footer {
  display: flex;
  gap: 20px;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
}
.action-btn {
  background: none;
  border: none;
  font-size: 14px;
  color: #888;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  border-radius: 6px;
  transition: background 0.1s;
}
.action-btn:active {
  background: #f0f0f0;
}
.action-btn span {
  font-size: 18px;
}
.like-btn.active {
  color: #ff3b30;
}
.comment-list {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid #f5f5f5;
}
.comment-item {
  font-size: 14px;
  color: #1a1a1a;
  padding: 4px 0;
  line-height: 1.5;
}
.comment-author {
  font-weight: 500;
  color: #07c160;
}
.comment-input-area {
  display: flex;
  gap: 8px;
  margin-top: 10px;
}
.comment-input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 16px;
  font-size: 14px;
  outline: none;
  background: #f8f8f8;
}
.comment-input:focus {
  border-color: #07c160;
}
.comment-send-btn {
  padding: 0 16px;
  border: none;
  border-radius: 16px;
  background: #07c160;
  color: #fff;
  font-size: 14px;
  cursor: pointer;
}
</style>