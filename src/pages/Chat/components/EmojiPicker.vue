<template>
  <div class="emoji-picker">
    <div 
      v-for="emoji in emojis" 
      :key="emoji" 
      class="emoji-item" 
      @click="emit('select', emoji)"
    >
      {{ emoji }}
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
const emit = defineEmits(['select'])

// 常用表情包列表（你可以随意增删）
const emojis = ref([
  '😊', '😂', '❤️', '🔥', '👍', '🎉', '😍', '🤔', '👏', '💪',
  '😭', '😘', '🥰', '😎', '🤗', '😱', '🥳', '🤯', '😴', '💀',
  '✨', '🌟', '⭐', '🌙', '☀️', '🌸', '🌺', '🌻', '🌹', '🌷'
])
</script>

<style scoped>
.emoji-picker {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 10px;
  background: var(--bg-page, #ffffff);
  border-top: 1px solid var(--border-color, #e5e5e5);
  max-height: 150px;
  overflow-y: auto;
}
.emoji-item {
  font-size: 26px;
  cursor: pointer;
  padding: 4px 6px;
  border-radius: 8px;
  transition: background 0.2s;
  user-select: none;
}
.emoji-item:hover {
  background: var(--bg-chat, #f0f0f0);
}
</style>