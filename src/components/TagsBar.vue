<script setup>
defineProps({
  tags: { type: Array, default: () => [] },
  activeTag: { type: String, default: '全部' }
})

const emit = defineEmits(['select'])

function onSelect(tag) {
  emit('select', tag)
}
</script>

<template>
  <div class="tags-bar">
    <div
      v-for="tag in tags"
      :key="tag"
      class="tag"
      :class="{ active: tag === activeTag }"
      @click="onSelect(tag)"
    >
      #{{ tag }}
    </div>
  </div>
</template>

<style scoped>
.tags-bar {
  display: flex;
  gap: 10px;
  padding: 12px 4px;
  margin-bottom: 8px;
  overflow-x: auto;
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.tags-bar::-webkit-scrollbar {
  display: none;
}

.tag {
  padding: 8px 16px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.9);
  color: #666;
  font-size: 13px;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.2s;
}

.tag:hover {
  background: #fff5f5;
  color: #ff2442;
}

.tag.active {
  background: #ff2442;
  color: white;
}
</style>
