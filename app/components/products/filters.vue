<template>
  <div class="p-4 border rounded-lg">
    <div class="flex justify-between items-center mb-2">
      <h3 class="font-bold">دسته‌بندی</h3>
      <button type="button" @click="collapsed = !collapsed">
        <IconArrowTop v-if="collapsed" />
        <IconArrowBottom v-else />
      </button>
    </div>

    <div v-show="!collapsed" class="flex flex-col gap-1">
      <ProductsCategoryNode
        v-for="item in categories"
        :key="item.id"
        :item="item"
        :selected="selectedCategories"
        @toggle="toggle"
      />
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";

const props = defineProps({
  selectedCategories: { type: Array, default: () => [] },
  categories: { type: Array, default: () => [] },
});

const emit = defineEmits(["update:selectedCategories"]);

const collapsed = ref(false);

function toggle(id) {
  const next = props.selectedCategories.includes(id)
    ? props.selectedCategories.filter((x) => x !== id)
    : [...props.selectedCategories, id];
  emit("update:selectedCategories", next);
}
</script>