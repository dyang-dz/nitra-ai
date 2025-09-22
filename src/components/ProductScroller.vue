<template>
  <div class="scroller-wrap" :style="{
    '--card-width': (typeof cardWidth === 'number' ? cardWidth + 'px' : String(cardWidth)),
    '--card-min-height': (typeof cardMinHeight === 'number' ? cardMinHeight + 'px' : String(cardMinHeight))
  }">
    <!-- Left arrow -->
    <button class="nav-btn left" type="button" aria-label="previous" @click="go(-1)" :disabled="atStart">
      ‹
    </button>

    <!-- Horizontal rail that holds product cards -->
    <div ref="rail" class="rail" @wheel.passive="onWheel">
      <div v-for="(p, i) in items" :key="p.link || p.name || i" class="snap-item">
        <ProductCard :product="p" />
      </div>
    </div>

    <!-- Right arrow -->
    <button class="nav-btn right" type="button" aria-label="next" @click="go(1)" :disabled="atEnd">
      ›
    </button>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import ProductCard from './ProductCard.vue'

const props = defineProps({
  products: { type: Array, default: () => [] },
  cardWidth: { type: [Number, String], default: 180 },
  cardMinHeight: { type: [Number, String], default: 360 }
})

// Always normalize to an array to avoid undefined errors
const items = computed(() => (Array.isArray(props.products) ? props.products : []))

const rail = ref(null)
const atStart = ref(true)
const atEnd = ref(false)

// Update whether the scroller is at the start/end
function updateEnds() {
  const el = rail.value
  if (!el) return
  const { scrollLeft, scrollWidth, clientWidth } = el
  atStart.value = scrollLeft <= 2
  atEnd.value = scrollLeft + clientWidth >= scrollWidth - 2
}

// Scroll by 90% of visible width in the given direction
function go(dir = 1) {
  const el = rail.value
  if (!el) return
  const step = Math.round(el.clientWidth * 0.9) * dir
  el.scrollBy({ left: step, behavior: 'smooth' })
  setTimeout(updateEnds, 250)
}

// Support trackpad/mouse wheel horizontal scrolling
function onWheel(e) {
  const el = rail.value
  if (!el) return
  const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
  el.scrollLeft += delta
  updateEnds()
}

let ro
onMounted(() => {
  updateEnds()
  rail.value?.addEventListener('scroll', updateEnds, { passive: true })
  // Keep end-state accurate on resize
  if ('ResizeObserver' in window) {
    ro = new ResizeObserver(updateEnds)
    ro.observe(rail.value)
  }
})

// When items change (e.g., data loaded), recompute end-state after render
watch(items, () => {
  setTimeout(updateEnds)
})

onBeforeUnmount(() => {
  rail.value?.removeEventListener('scroll', updateEnds)
  ro?.disconnect?.()
})
</script>

<style scoped>
.scroller-wrap {
  position: relative;
  padding: 6px 28px;
  /* Provide space for the left/right arrows */
  --card-width: 180px;
  /* Default card width (overridable via props) */
  --card-min-height: 360px;
  /* Default min height for card (overridable) */
}

/* Horizontal rail: only horizontal scroll; children stretch to equal height */
.rail {
  display: flex;
  gap: 10px;
  /* Slightly smaller gap between cards */
  align-items: stretch;
  overflow-x: auto;
  overflow-y: hidden;
  scroll-snap-type: x mandatory;
  scroll-behavior: smooth;
  padding: 4px 2px;
  scrollbar-width: none;
  /* Hide scrollbar in Firefox */
}

.rail::-webkit-scrollbar {
  display: none;
  /* Hide scrollbar in WebKit */
}

/* Each card is a snap point, fixed width and full height */
.snap-item {
  scroll-snap-align: start;
  flex: 0 0 auto;
  width: var(--card-width);
  min-height: var(--card-min-heigaht);
  display: flex;
  /* Let inner ProductCard take full height */
}

/* Make ProductCard equal-height and keep the primary button aligned to bottom
   If your card’s outer class differs, replace .product-card accordingly. */
.snap-item :deep(.product-card) {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.snap-item :deep(.product-card .info) {
  flex: 1;
}

.snap-item :deep(.product-card .view-btn) {
  margin-top: 12px;
}

/* Arrow buttons */
.nav-btn {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 0;
  background: #fff;
  box-shadow: 0 2px 10px rgba(0, 0, 0, .15);
  cursor: pointer;
  line-height: 1;
  font-size: 18px;
  display: grid;
  place-items: center;
  color: #2e3538;
}

.nav-btn.left {
  left: 2px;
}

.nav-btn.right {
  right: 40px;
}

.nav-btn:disabled {
  opacity: .35;
  cursor: default;
  box-shadow: none;
}

/* RWD: slightly narrower cards on small screens */
@media (max-width: 640px) {
  .scroller-wrap {
    --card-width: 160px;
  }
}
</style>
