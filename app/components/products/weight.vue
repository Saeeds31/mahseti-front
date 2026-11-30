<template>
  <div v-if="filterAttributes.length" class="flex flex-col gap-2">
    <div
      v-for="attr in filterAttributes"
      :key="attr.id"
      class="p-4 border rounded-inner mt-2"
    >
      <div class="flex justify-between items-center mb-2">
        <h2 class="font-bold">{{ attr.name }}</h2>
        <button type="button" @click="toggleCollapse(attr.id)">
          <IconArrowTop v-if="collapsedMap[attr.id]" />
          <IconArrowBottom v-else />
        </button>
      </div>

      <div v-show="!collapsedMap[attr.id]" class="grid grid-cols-3 gap-2 py-4">
        <div
          v-for="item in attr.values"
          :key="item.id"
          @click="toggleValue(item.id)"
          class="cursor-pointer text-center border p-2 rounded-inner transition-colors duration-200 text-xs flex items-center justify-center gap-1"
          :class="{
            'bg-secondary text-primery border-black': selectedWeight.includes(item.id),
            'bg-primary text-muted border-border-light': !selectedWeight.includes(item.id),
          }"
        >
          <!-- اگر ویژگی رنگ (code) بود، دایره رنگی نشون بده -->
          <span
            v-if="attr.value_type === 'code' && item.extra_value"
            class="inline-block w-4 h-4 rounded-full border border-gray-300"
            :style="{ backgroundColor: item.extra_value }"
          ></span>
          <span>{{ item.value }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import { useCategoryStore } from "~/store/menu.js";

const props = defineProps({
  // آرایه‌ای از attributeValueIdهایی که انتخاب شدن
  selectedWeight: { type: Array, default: () => [] },
});

const emit = defineEmits(["update:selectedWeight"]);

const categoryStore = useCategoryStore();

// نگهداری وضعیت collapse برای هر ویژگی
const collapsedMap = ref({});

function toggleCollapse(attrId) {
  collapsedMap.value[attrId] = !collapsedMap.value[attrId];
}

// خواندن ویژگی‌ها از استور
const filterAttributes = computed(() => {
  return (
    categoryStore.filters?.data?.attributes ||
    categoryStore.filters?.attributes ||
    []
  );
});

// انتخاب/لغو انتخاب یک attributeValueId
function toggleValue(valueId) {
  const current = props.selectedWeight;
  const next = current.includes(valueId)
    ? current.filter((id) => id !== valueId)
    : [...current, valueId];
  emit("update:selectedWeight", next);
}
</script>