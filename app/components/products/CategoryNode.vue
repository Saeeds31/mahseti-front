<template>
  <div>
    <label class="flex justify-between items-center border-b pb-1 cursor-pointer">
      <span>{{ item.title }}</span>
      <input
        type="checkbox"
        :checked="selected.includes(item.id)"
        @change="$emit('toggle', item.id)"
        class="ml-2 accent-green-600"
      />
    </label>

    <div v-if="item.children?.length" class="mr-4 mt-1 flex flex-col gap-1">
      <ProductsCategoryNode
        v-for="child in item.children"
        :key="child.id"
        :item="child"
        :selected="selected"
        @toggle="(id) => $emit('toggle', id)"
      />
    </div>
  </div>
</template>

<script setup>
defineOptions({ name: "ProductsCategoryNode" });

defineProps({
  item: { type: Object, required: true },
  selected: { type: Array, default: () => [] },
});

defineEmits(["toggle"]);
</script>