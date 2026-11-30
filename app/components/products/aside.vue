<template>
  <aside class="lg:w-[25%] w-full flex flex-col gap-6">
    <div class="flex justify-between items-center mb-4">
      <h3 class="font-semibold">فیلتر کردن</h3>
      <iconFilter />
    </div>

    <!-- دسته بندی -->
    <ProductsFilters :categories="categories" :selectedCategories="selectedCategories"
      @update:selectedCategories="(v) => emit('update:selectedCategories', v)" />

    <!-- جستجو -->
    <ProductsSearch :modelValue="query" @update:modelValue="(v) => emit('update:query', v)" @search="applyFilters" />

    <!-- سایز -->
    <ProductsWeight :selectedWeight="selectedWeight" @update:selectedWeight="(v) => emit('update:selectedWeight', v)" />

    <!-- فقط موجود -->
    <ProductsAvailable :onlyAvailable="onlyAvailable" @update:onlyAvailable="(v) => emit('update:onlyAvailable', v)" />

    <!-- محدوده قیمت -->
    <ProductsRangprice :mainPriceRange="mainPriceRange" :priceRange="priceRange"
      @update:priceRange="(v) => emit('update:priceRange', v)" />

    <button class="btn w-full mt-5 py-2 px-4 !bg-pink-600 text-white rounded-lg hover:bg-green-500 transition-colors"
      @click="applyFilters">
      اعمال فیلتر
    </button>
  </aside>
</template>

<script setup>
import { computed } from "vue";
import { useCategoryStore } from "~/store/menu.js";

const categoryStore = useCategoryStore();
await categoryStore.fetchMenuData();

const categories = computed(
  () => categoryStore.filters?.data?.categories || categoryStore.filters?.categories || [],
);
const mainPriceRange = computed(
  () => categoryStore.filters?.data?.price || categoryStore.filters?.price || {},
);

defineProps({
  selectedCategories: { type: Array, default: () => [] },
  selectedWeight: { type: Array, default: () => [] },
  onlyAvailable: { type: Boolean, default: false },
  priceRange: { type: Array, default: () => ["", ""] },
  query: { type: String, default: "" },
});

const emit = defineEmits([
  "update:selectedCategories",
  "update:selectedWeight",
  "update:onlyAvailable",
  "update:priceRange",
  "update:query",
  "apply-filter",
]);

const applyFilters = () => emit("apply-filter");
</script>