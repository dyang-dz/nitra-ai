<template>
  <q-card class="chat-card fixed-size">
    <!-- Header -->
    <div class="header q-pa-sm">
      <div class="header-left">
        <div class="title-block">
          <div class="title">
            <img class="header-avatar" alt="Nitra logo"
              src="https://21506470.fs1.hubspotusercontent-na1.net/hub/21506470/hubfs/Round%20Profile%20Photo.png?width=50&height=28"
              srcset="
                https://21506470.fs1.hubspotusercontent-na1.net/hub/21506470/hubfs/Round%20Profile%20Photo.png?width=50&height=28 1x,
                https://21506470.fs1.hubspotusercontent-na1.net/hub/21506470/hubfs/Round%20Profile%20Photo.png?width=100&height=56 2x,
                https://21506470.fs1.hubspotusercontent-na1.net/hub/21506470/hubfs/Round%20Profile%20Photo.png?width=150&height=84 3x
              " sizes="50px" decoding="async" fetchpriority="high" />
            Nitra AI
            <q-icon class="tool" name="fa-solid fa-wand-magic-sparkles" size="16px" color="white" />
          </div>
          <div class="subtitle">{{ t('subtitle') }}</div>
        </div>
      </div>

      <q-space />

      <!-- Language switcher -->
      <q-select v-model="lang" :options="langOptions" dense outlined options-dense emit-value map-options
        class="lang-select q-mr-sm" aria-label="Language" />

      <!-- Close button (top right) -->
      <q-btn dense flat round color="white" aria-label="Close" icon="fa-solid fa-xmark" @click="minimize" />
    </div>

    <!-- Body -->
    <div ref="bodyRef" class="q-pa-sm body">
      <ChatBubble v-for="(m, i) in msgs" :key="i" :role="m.role" :text="m.text" :tKey="m.tKey" :products="m.products"
        :suggestions="m.suggestions" @suggest="handleSuggest" />
      <!-- AI typing indicator -->
      <ChatBubble v-if="typingBuffer" role="assistant" :text="typingBuffer" />
    </div>

    <!-- Footer -->
    <div class="footer q-pa-sm">
      <!-- Top row: Upload quick actions -->
      <div class="quick-strip">
        <!-- Trigger chip -->
        <div ref="uploadChip" class="upload-chip" @click.stop="uploadMenu = !uploadMenu"
          @keydown.enter.space.prevent.stop="uploadMenu = !uploadMenu" role="button" tabindex="0" aria-haspopup="menu"
          :aria-expanded="uploadMenu ? 'true' : 'false'">
          <q-icon name="fa-regular fa-file-lines" class="qa-icon-left" />
          <span class="qa-label">{{ t('uploadSupplier') }}</span>
        </div>

        <!-- Dropdown menu -->
        <q-menu v-model="uploadMenu" :target="uploadChip" anchor="bottom left" self="top left" no-parent-event
          class="qa-menu">
          <q-list dense style="min-width: 280px">
            <q-item clickable v-close-popup @click="quickAsk('Upload your supplier list')">
              <q-item-section avatar>
                <q-icon name="fa-regular fa-file-lines" color="teal-6" />
              </q-item-section>
              <q-item-section>{{ t('uploadSupplier') }}</q-item-section>
            </q-item>

            <q-separator />

            <q-item clickable v-close-popup @click="quickAsk('Check if Avastin is in stock')">
              <q-item-section avatar>
                <q-icon name="fa-solid fa-cart-shopping" color="teal-6" />
              </q-item-section>
              <q-item-section>{{ t('ask.avastinStock') }}</q-item-section>
            </q-item>

            <q-item clickable v-close-popup @click="quickAsk(`Check if there's a better price for Xeomin`)">
              <q-item-section avatar>
                <q-icon name="fa-solid fa-hand-holding-dollar" color="teal-6" />
              </q-item-section>
              <q-item-section>{{ t('ask.xeominBetterPrice') }}</q-item-section>
            </q-item>

            <q-item clickable v-close-popup @click="quickAsk('What are some generic options for Restylane')">
              <q-item-section avatar>
                <q-icon name="fa-solid fa-magnifying-glass" color="teal-6" />
              </q-item-section>
              <q-item-section>{{ t('ask.restylaneGeneric') }}</q-item-section>
            </q-item>

            <q-item clickable v-close-popup @click="quickAsk(`What's the best product for Xeomin`)">
              <q-item-section avatar>
                <q-icon name="fa-solid fa-thumbs-up" color="teal-6" />
              </q-item-section>
              <q-item-section>{{ t('ask.xeominBestProduct') }}</q-item-section>
            </q-item>
          </q-list>
        </q-menu>
      </div>

      <!-- Bottom row: Input field + Send -->
      <div class="footer-row">
        <q-input v-model="q" dense filled :placeholder="t('placeholder')" class="msg-input" @keyup.enter="send" />
        <input ref="fileInputRef" class="hidden-file-input" type="file" multiple :accept="fileAccept"
          @change="onFilesSelected" />

        <q-btn flat round aria-label="Attach file" icon="fa-solid fa-paperclip" class="attach-btn q-ml-xs q-mr-xs"
          @click="onUploadClick" />

        <q-btn round unelevated aria-label="Send" icon="fa-solid fa-chevron-right" class="send-btn" :disable="!q"
          @click="send" />
      </div>
    </div>
  </q-card>
</template>

<script setup>
import { ref, nextTick, onMounted, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import ChatBubble from './ChatBubble.vue'
import parseProducts from 'src/utils/parseProducts'
import parseSuggestions from 'src/utils/parseSuggestions'
import { chatMap } from 'src/stores/chatStore'

const emit = defineEmits(['minimize'])
const { t, locale } = useI18n({ useScope: 'global' })

const q = ref('')
const msgs = ref([]) // [{ role, text?, tKey?, products?, suggestions? }]
const bodyRef = ref(null)

const typingBuffer = ref('')
let typingTimer = null
const fileInputRef = ref(null)
const fileAccept = '.csv,.xlsx,.xls,.pdf,image/*'


// Language switching
const langOptions = [
  { label: 'English', value: 'en-US' },
  { label: 'Deutsch', value: 'de-DE' },
  { label: 'Français', value: 'fr-FR' }
]
const lang = ref(locale.value)

// Upload dropdown
const uploadMenu = ref(false)
const uploadChip = ref(null)

onMounted(() => {
  const saved = localStorage.getItem('nitra-lang')
  if (saved && saved !== locale.value) {
    locale.value = saved
    lang.value = saved
  }
  // Opening welcome message (with typewriter effect)
  startTypingI18n('welcome', false)
})

watch(lang, (val) => {
  locale.value = val
  localStorage.setItem('nitra-lang', val)
})

function autoscroll() {
  nextTick(() => {
    const el = bodyRef.value
    if (el) el.scrollTop = el.scrollHeight
  })
}

function send() {
  if (!q.value) return
  const userText = q.value
  msgs.value.push({ role: 'user', text: userText })
  q.value = ''
  autoscroll()

  // show temporary Thinking...
  const { id, shownAt } = pushThinking()

  const hit = chatMap[userText]
  const doRespond = () => {
    removeThinking(id)
    if (hit?.message?.content) {
      startTypingPlain(hit.message.content, true)
    } else {
      startTypingI18n('noData', false)
    }
  }

  // keep Thinking... visible for at least 2000ms
  const MIN_VISIBLE = 2000
  const wait = Math.max(0, MIN_VISIBLE - (Date.now() - shownAt))
  setTimeout(doRespond, wait)
}

function quickAsk(text) {
  if (!text) return
  msgs.value.push({ role: 'user', text })
  autoscroll()

  const hit = chatMap[text]
  if (hit?.message?.content) {
    startTypingPlain(hit.message.content, true)
  } else {
    startTypingI18n('noData', false)
  }
}
function pushThinking() {
  const id = `${Date.now()}-${Math.random()}`
  const shownAt = Date.now()
  msgs.value.push({ role: 'assistant', text: t('thinking'), _temp: true, _id: id })
  autoscroll()
  return { id, shownAt }
}

function removeThinking(id) {
  const i = msgs.value.findIndex(m => m._temp && m._id === id)
  if (i !== -1) msgs.value.splice(i, 1)
}

/** Click suggestion chip → treat as user input and send */
function handleSuggest(text) {
  if (!text) return
  msgs.value.push({ role: 'user', text })
  autoscroll()

  // show temporary Thinking...
  const { id, shownAt } = pushThinking()

  const hit = chatMap[text]
  const doRespond = () => {
    removeThinking(id)
    if (hit?.message?.content) {
      startTypingPlain(hit.message.content, true)
    } else {
      startTypingI18n('noData', false)
    }
  }

  // keep Thinking... visible for at least 200ms
  const MIN_VISIBLE = 2000
  const wait = Math.max(0, MIN_VISIBLE - (Date.now() - shownAt))
  setTimeout(doRespond, wait)
}

/** Typewriter: i18n key */
function startTypingI18n(key, hasProducts) {
  const full = t(key)
  startTypingCore(full, () => {
    msgs.value.push({
      role: 'assistant',
      tKey: key,                          // Keep key
      text: full,                         // Also provide text to ensure rendering
      products: hasProducts ? parseProducts(full) : [],
      suggestions: parseSuggestions(full)
    })
    autoscroll()
  })
}

/** Typewriter: plain text */
function startTypingPlain(fullText, hasProducts) {

  startTypingCore(fullText, () => {
    msgs.value.push({
      role: 'assistant',
      text: fullText,
      products: hasProducts ? parseProducts(fullText) : [],
      suggestions: parseSuggestions(fullText)
    })
    autoscroll()
  })
}

/** Typewriter core */
function startTypingCore(fullText, onDone) {
  typingBuffer.value = ''
  let i = 0
  clearInterval(typingTimer)

  typingTimer = setInterval(() => {
    typingBuffer.value += fullText[i] || ''
    i++
    autoscroll()

    if (i >= fullText.length) {
      clearInterval(typingTimer)
      typingBuffer.value = ''
      onDone?.()
    }
  }, 1)
}

function onUploadClick() {
  fileInputRef.value?.click()
}

function onFilesSelected(e) {
  const files = Array.from(e.target?.files || [])
  if (!files.length) return
  console.log('[Upload] selected files:', files)
  e.target.value = ''
}

function minimize() { emit('minimize') }
</script>

<style scoped>
/* ===== Header (two-row layout) ===== */
.header {
  background: #264D4F;
  color: #fff;
  display: flex;
  align-items: flex-start;
  /* Align with top edge of left icon */
  padding: 14px 14px 12px;
  border-top-left-radius: 12px;
  border-top-right-radius: 12px;
}

.header-left {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

/* Left logo */
.header-avatar {
  width: 28px;
  height: 28px;
  border-radius: 4px;
  object-fit: cover;
  box-shadow: none;
  image-rendering: auto;
  transform: none;
}

/* Title and subtitle */
.title-block {
  display: flex;
  flex-direction: column;
  line-height: 1.1;
  margin-top: 2px;
}

/* Main title */
.title {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-weight: 800;
  font-size: 20px;
  letter-spacing: .2px;
}

.title .tool {
  color: #E8F2F2;
  opacity: .9;
  font-size: 16px;
  transform: translateY(1px);
}

/* Second line: subtitle */
.subtitle {
  margin-top: 8px;
  margin-left: 8px;
  font-size: 14px;
  color: rgba(255, 255, 255, .9);
}

/* Language switcher appearance */
.lang-select {
  margin-left: auto;
}

.lang-select :deep(.q-field__control) {
  background: rgba(255, 255, 255, .08);
  border-color: rgba(255, 255, 255, .25);
  color: #fff;
  min-width: 140px;
  height: 40px;
}

.lang-select :deep(.q-field__native),
.lang-select :deep(.q-item__label),
.lang-select :deep(.q-icon) {
  color: #fff;
}

.lang-select :deep(.q-field__control:hover) {
  border-color: rgba(255, 255, 255, .4);
}

/* Top right close button */
:deep(.q-btn[aria-label="Close"] .q-icon) {
  color: #fff;
  font-size: 18px;
}

/* ===== Body & Footer ===== */
.body {
  flex: 1;
  overflow: auto;
  padding-top: 8px;
}

.footer {
  border-top: 1px solid #EBEEEF;
  position: relative;
  overflow: visible;
}

/* Quick strip: align with left side of chat box */
.quick-strip {
  display: block;
  padding: 0 0 8px 0;
}

.upload-chip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  border: 0;
  color: #147369;
  background: #fff;
  padding: 6px 10px;
  border-radius: 999px;
  cursor: pointer;
  user-select: none;
}

.upload-chip .qa-icon-left {
  font-size: 14px;
}

.upload-chip .qa-caret {
  font-size: 12px;
  margin-left: 2px;
  color: #2e3538;
}

/* Quasar Menu overlays on input field */
.qa-menu {
  z-index: 5000;
}

/* Bottom input layout */
.footer-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.msg-input {
  flex: 1;
}

.footer :deep(.q-field) {
  --h: 38px;
  height: var(--h);
}

.footer :deep(.q-field__control) {
  min-height: 38px;
  border-radius: 10px;
}

.footer :deep(.q-btn) {
  width: 38px;
  height: 38px;
  box-shadow: none;
}

.footer :deep(.q-btn .q-icon) {
  font-size: 17px;
  color: #2e3538;
}

/* Card size */
.chat-card.fixed-size {
  width: clamp(320px, 90vw, 720px);
  height: clamp(420px, 70vh, 560px);
  display: flex;
  flex-direction: column;
  border-radius: 12px;
  box-shadow: 0 24px 60px rgba(0, 0, 0, .18);
}

.hidden-file-input {
  display: none;
}

.attach-btn :deep(.q-icon) {
  font-size: 18px;
  color: #6b7b80;
}

.attach-btn:hover :deep(.q-icon) {
  color: #2e3538;
}

/* Send button appearance */
.send-btn {
  width: 40px;
  height: 40px;
  background: #264D4F;
  color: #fff;
  box-shadow: none;
}

.send-btn:disabled {
  background: #9fb2b3;
  color: #fff;
  opacity: 0.9;
}

.send-btn :deep(.q-icon) {
  font-size: 18px;
  color: #fff !important;
}

/* Attachment button */
.attach-btn :deep(.q-icon) {
  color: #9aa7ae;
  font-size: 18px;
}

/* RWD */
@media (max-width:1024px) {
  .chat-card.fixed-size {
    width: min(600px, calc(100vw - 32px));
    height: min(540px, 72vh);
    border-radius: 12px;
  }
}

@media (max-width:640px) {
  .chat-card.fixed-size {
    width: calc(100vw - 24px);
    height: 70vh;
    border-radius: 12px;
  }
}
</style>