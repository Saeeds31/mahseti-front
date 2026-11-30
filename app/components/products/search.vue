<template>
  <form
    @submit.prevent="$emit('search')"
    class="relative w-full border rounded-inner mt-2 p-4"
  >
    <h3 class="font-semibold mb-3">جستجو کنید</h3>
    <input
      :value="modelValue"
      @input="$emit('update:modelValue', $event.target.value)"
      class="border py-3 px-7 rounded-inner w-full text-xs pr-4 pl-12 outline-none"
      type="search"
      placeholder="جستجو ..."
    />
    <button type="submit" class="absolute left-7 top-[65%] -translate-y-1/2">
      <IconSearch class="w-4 h-4" />
    </button>
  </form>
</template>

<script setup>
defineProps({
  modelValue: { type: String, default: "" },
});

defineEmits(["update:modelValue", "search"]);
</script>