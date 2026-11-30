<template>
  <div class="border rounded-inner p-4 mb-6 mt-2">
    <h3 class="font-semibold mb-3">محدوده قیمت</h3>
    <div class="flex gap-2 items-center">
      <input
        type="number"
        min="0"
        class="border p-2 rounded w-full"
        :value="priceRange[0]"
        :placeholder="Number(mainPriceRange?.min_price || 0).toLocaleString('fa-IR')"
        @input="update(0, $event.target.value)"
      />
      <span class="px-2">تا</span>
      <input
        type="number"
        min="0"
        class="border p-2 rounded w-full"
        :value="priceRange[1]"
        :placeholder="Number(mainPriceRange?.max_price || 0).toLocaleString('fa-IR')"
        @input="update(1, $event.target.value)"
      />
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  priceRange: { type: Array, default: () => ["", ""] },
  mainPriceRange: { type: Object, default: () => ({}) },
});

const emit = defineEmits(["update:priceRange"]);

function update(index, value) {
  const next = [...props.priceRange];
  next[index] = value === "" ? "" : Number(value);
  emit("update:priceRange", next);
}
</script>