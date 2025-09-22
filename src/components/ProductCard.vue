<template>
  <!-- Single product card used inside the horizontal ProductScroller -->
  <div class="product-card">
    <!-- Product image (kept in a fixed-height thumb area so all cards align) -->
    <div class="thumb">
      <img :src="product.image" :alt="product.name" loading="lazy" />
    </div>

    <!-- Textual details: name, price, vendor/brand -->
    <div class="meta">
      <div class="name text-sm">{{ product.name }}</div>
      <div class="price text-md">{{ product.price }}</div>
      <div class="text-xs q-mt-xs">
        <span>Vendor: {{ product.vendor }}</span><br />
        <span>Brand: {{ product.brand }}</span>
      </div>
    </div>

    <!-- Primary action: opens the product link in a new tab -->
    <div class="actions">
      <q-btn unelevated color="orange-9" label="View Product" class="full-width" :href="product.link" target="_blank" />
    </div>
  </div>
</template>

<script setup>
// This component receives a "product" object and renders a compact card.
// Expected product shape:
// {
//   name: String,
//   price: String,        // e.g. "$12.50"
//   vendor: String,       // e.g. "Medline"
//   brand: String,        // e.g. "MEDLINE"
//   link: String,         // absolute URL to product page
//   image: String         // absolute URL to product image
// }

defineProps({
  product: {
    type: Object,
    required: true
  }
})
</script>
