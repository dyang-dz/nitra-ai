<template>
  <div :class="['chat-row', role]">
    <div v-if="role === 'assistant'" class="avatar">
      <img class="bubble-avatar" alt="AI Avatar"
        src="https://21506470.fs1.hubspotusercontent-na1.net/hub/21506470/hubfs/Round%20Profile%20Photo.png?width=28&height=28"
        srcset="
        https://21506470.fs1.hubspotusercontent-na1.net/hub/21506470/hubfs/Round%20Profile%20Photo.png?width=28&height=28 1x,
        https://21506470.fs1.hubspotusercontent-na1.net/hub/21506470/hubfs/Round%20Profile%20Photo.png?width=56&height=56 2x,
        https://21506470.fs1.hubspotusercontent-na1.net/hub/21506470/hubfs/Round%20Profile%20Photo.png?width=84&height=84 3x
      " sizes="28px" decoding="async" />
    </div>

    <div :class="['chat-bubble', role]">
      <div v-html="rendered"></div>

      <!-- Product Cards -->
      <ProductScroller v-if="products?.length" :products="products" />

      <!-- Suggestions -->
      <div v-if="suggestions?.length" class="suggestions">
        <button v-for="(s, i) in suggestions" :key="i" class="suggestion-chip" @click="$emit('suggest', s)">
          {{ s }}

        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import ProductScroller from './ProductScroller.vue'


const props = defineProps({
  role: { type: String, default: 'assistant' },
  text: { type: String, default: '' },
  products: { type: Array, default: () => [] },
  suggestions: { type: Array, default: () => [] }
})

const rendered = computed(() => {

  let text = (props.text || '').replace(
    /(\n|\s)*Suggest(?:ed|ion)\s+Question[s]?\s*:\s*[\s\S]*$/i,
    ''
  )

  text = text.replace(/^[ \t]*[-*]?\s*Unit of Measure:.*(?:\r?\n)?/gmi, '')
  text = text.replace(/^[ \t]*[-*]?\s*\[?Image Link\]?.*(?:\r?\n)?/gmi, '')
  text = text.replace(/\[Product Link\]/gi, '[View Product]')

  return text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
    .replace(/\n/g, '<br/>')
})
</script>

<style scoped>
.chat-row {
  display: flex;
  align-items: flex-start;
  margin: 8px 0;
}

.avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  overflow: hidden;
  margin-right: 6px;
  flex-shrink: 0;
}

.avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.chat-bubble {
  display: inline-block;
  width: fit-content;
  max-width: 75%;
  padding: 8px 14px;
  border-radius: 12px;
  line-height: 1.5;
  margin: 8px 0;
  font-size: 14px;
  word-break: break-word;
  box-shadow: 0 2px 8px rgba(0, 0, 0, .06);
}

.chat-bubble :deep(a) {
  color: #ff7a00;
  text-decoration: underline;
}

.chat-bubble.assistant {
  background: #f4f5f6;
  color: #2e3538;
}

.chat-bubble.user {
  background: #cbe5e6;
  margin-left: auto;
  color: #2e3538;
}

.suggestions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}

.suggestion-chip {
  background: #e9f6f6;
  border: 1px solid #b6dcdc;
  border-radius: 16px;
  padding: 6px 12px;
  font-size: 13px;
  cursor: pointer;
  transition: background 0.2s;
}

.suggestion-chip:hover {
  background: #d2efef;
}

.bubble-avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  object-fit: cover;
  display: block;
  image-rendering: auto;
  transform: none;
}
</style>