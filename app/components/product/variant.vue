<script setup>
import { computed, ref, watch } from "vue";
import ProductVerityWeight from "~/components/product/verity/weight.vue";
import ProductVerityCount from "~/components/product/verity/count.vue";

import { useCartStore } from "~/store/cart";
const cartStore = useCartStore();
let addToCartMessage = computed(() => cartStore.addToCartMessage);

const props = defineProps({
  primaryAttribute: { type: Object, default: null },
  secondaryAttribute: { type: Object, default: null },
  primaryLabel: { type: String, default: "گزینه ۱" },
  secondaryLabel: { type: String, default: "گزینه ۲" },
  nestedMap: { type: Object, default: () => ({}) },
  variants: { type: Array, default: () => [] },
  showError: { type: Boolean, default: false },
});

const emit = defineEmits([
  "update:selectedVariant",
  "update:quantity",
  "update:selectedPrimaryId",
  "update:selectedSecondaryId",
]);

const selectedPrimaryId = ref(null);
const selectedSecondaryId = ref(null);
const quantity = ref(1);

const isDualAttribute = computed(
  () => !!props.primaryAttribute && !!props.secondaryAttribute,
);

/**
 * آیا این variant مجاز به نمایش است؟
 * show_front=false → کلاً مخفی
 */
const isVariantVisible = (variant) => {
  if (!variant) return false;
  return variant.show_front !== false;
};

/**
 * آیا این variant قابل انتخاب است؟ (هم مجاز، هم موجود)
 */
const isVariantSelectable = (variant) => {
  if (!variant) return false;
  if (variant.show_front === false) return false;
  return variant.is_available === true && variant.stock > 0;
};

/**
 * بررسی می‌کنه که آیا یه value (رنگ یا سایز) حداقل یه ترکیب مجاز داره
 */
const hasAnyAvailableVariant = (attributeId, valueId) => {
  // 🔹 attribute اول
  if (attributeId === props.primaryAttribute?.id) {
    const map = props.nestedMap?.[valueId];
    if (!map) {
      return props.variants.some(
        (v) =>
          isVariantSelectable(v) &&
          v.values?.some((val) => val.id === valueId),
      );
    }
    return Object.values(map).some((variant) => isVariantSelectable(variant));
  }

  // 🔹 attribute دوم
  if (attributeId === props.secondaryAttribute?.id) {
    for (const primaryKey of Object.keys(props.nestedMap || {})) {
      const variant = props.nestedMap[primaryKey]?.[valueId];
      if (isVariantSelectable(variant)) {
        return true;
      }
    }
    return false;
  }

  return true;
};

/**
 * گزینه‌های attribute اول (رنگ)
 */
const primaryOptions = computed(() => {
  const attribute = props.primaryAttribute;
  if (!attribute?.values?.length) return [];

  return attribute.values
    .map((value) => {
      if (isDualAttribute.value) {
        // 🔹 دو‌تنوعی
        if (selectedSecondaryId.value) {
          // سایز انتخاب شده → فقط رنگ‌هایی که با این سایز ترکیب مجاز دارند
          const variant =
            props.nestedMap?.[value.id]?.[selectedSecondaryId.value];
          if (!isVariantVisible(variant)) return null; // 🔹 کلاً حذف
          return {
            id: value.id,
            value: value.value,
            label: value.value,
            isAvailable: isVariantSelectable(variant),
          };
        } else {
          // سایز انتخاب نشده → رنگی که حداقل یک ترکیب مجاز دارد
          const map = props.nestedMap?.[value.id];
          if (!map) return null;
          const hasAnyVisible = Object.values(map).some((v) =>
            isVariantVisible(v),
          );
          if (!hasAnyVisible) return null; // 🔹 رنگی که همه ترکیب‌هاش مخفی است
          const hasAnySelectable = Object.values(map).some((v) =>
            isVariantSelectable(v),
          );
          return {
            id: value.id,
            value: value.value,
            label: value.value,
            isAvailable: hasAnySelectable,
          };
        }
      }

      // 🔹 تک‌تنوعی
      const variant = props.variants.find(
        (v) => v.values?.length === 1 && v.values[0].id === value.id,
      );
      if (variant && !isVariantVisible(variant)) return null; // 🔹 حذف
      const available = variant
        ? isVariantSelectable(variant)
        : value.is_available !== false;
      return {
        id: value.id,
        value: value.value,
        label: value.value,
        isAvailable: available,
      };
    })
    .filter(Boolean); // 🔹 nullها حذف می‌شوند
});

/**
 * گزینه‌های attribute دوم (سایز)
 */
const secondaryOptions = computed(() => {
  const attribute = props.secondaryAttribute;
  if (!attribute?.values?.length) return [];

  return attribute.values
    .map((value) => {
      if (isDualAttribute.value) {
        if (selectedPrimaryId.value) {
          // رنگ انتخاب شده → فقط سایزهایی که با این رنگ ترکیب مجاز دارند
          const variant =
            props.nestedMap?.[selectedPrimaryId.value]?.[value.id];
          if (!isVariantVisible(variant)) return null; // 🔹 کلاً حذف
          return {
            id: value.id,
            value: value.value,
            label: value.value,
            isAvailable: isVariantSelectable(variant),
          };
        } else {
          // رنگ انتخاب نشده → سایزی که حداقل یک ترکیب مجاز دارد
          let hasAnyVisible = false;
          for (const primaryKey of Object.keys(props.nestedMap || {})) {
            const v = props.nestedMap[primaryKey]?.[value.id];
            if (isVariantVisible(v)) {
              hasAnyVisible = true;
              break;
            }
          }
          if (!hasAnyVisible) return null; // 🔹 کلاً حذف
          const hasAnySelectable = Object.keys(props.nestedMap || {}).some(
            (primaryKey) =>
              isVariantSelectable(props.nestedMap[primaryKey]?.[value.id]),
          );
          return {
            id: value.id,
            value: value.value,
            label: value.value,
            isAvailable: hasAnySelectable,
          };
        }
      }

      // 🔹 تک‌تنوعی (فقط سایز)
      const variant = props.variants.find(
        (v) => v.values?.length === 1 && v.values[0].id === value.id,
      );
      if (variant && !isVariantVisible(variant)) return null; // 🔹 حذف
      const available = variant
        ? isVariantSelectable(variant)
        : value.is_available !== false;
      return {
        id: value.id,
        value: value.value,
        label: value.value,
        isAvailable: available,
      };
    })
    .filter(Boolean);
});

const secondaryRequired = computed(() => !!props.secondaryAttribute);

const resolveVariant = (primaryId, secondaryId) => {
  if (!primaryId) return null;

  if (secondaryId) {
    const forward = props.nestedMap?.[primaryId]?.[secondaryId];
    if (forward && isVariantVisible(forward)) return forward;

    const backward = props.nestedMap?.[secondaryId]?.[primaryId];
    if (backward && isVariantVisible(backward)) return backward;
  }

  return props.variants.find(
    (variant) =>
      isVariantVisible(variant) &&
      variant.values?.some((value) => value.id === primaryId),
  );
};

// 🔹 وقتی رنگ عوض می‌شود
watch(selectedPrimaryId, () => {
  emit("update:selectedPrimaryId", selectedPrimaryId.value);

  if (!secondaryRequired.value) return;

  if (!selectedPrimaryId.value) {
    // رنگ پاک شد → سایز را هم اگر لازم بود نگه دار (یا پاک کن)
    // اینجا سایز را نگه می‌داریم چون ممکن است با رنگ دیگری سازگار باشد
    return;
  }

  const allowedMap = props.nestedMap?.[selectedPrimaryId.value];
  if (!allowedMap) {
    selectedSecondaryId.value = null;
    return;
  }

  // 🔹 اگر سایز انتخاب‌شده با رنگ جدید سازگار نیست، ریست کن
  if (selectedSecondaryId.value) {
    const currentVariant = allowedMap[selectedSecondaryId.value];
    if (!isVariantVisible(currentVariant)) {
      // اولین سایز قابل انتخاب را انتخاب کن
      const firstAvailable = secondaryOptions.value.find(
        (option) => option.isAvailable,
      );
      selectedSecondaryId.value = firstAvailable?.id ?? null;
    }
  } else {
    // اگر سایزی انتخاب نشده، اولین گزینه قابل انتخاب را انتخاب کن
    const firstAvailable = secondaryOptions.value.find(
      (option) => option.isAvailable,
    );
    if (firstAvailable) {
      selectedSecondaryId.value = firstAvailable.id;
    }
  }
});

// 🔹 وقتی سایز عوض می‌شود
watch(selectedSecondaryId, (newSecondaryId) => {
  emit("update:selectedSecondaryId", newSecondaryId);

  // اگر رنگ انتخاب شده و سایز جدید با آن سازگار نیست → رنگ را ریست کن
  if (isDualAttribute.value && selectedPrimaryId.value && newSecondaryId) {
    const variant =
      props.nestedMap?.[selectedPrimaryId.value]?.[newSecondaryId];
    if (!isVariantVisible(variant)) {
      // رنگ فعلی حذف شده → اولین رنگ قابل انتخاب را انتخاب کن
      const firstAvailable = primaryOptions.value.find(
        (option) => option.isAvailable,
      );
      selectedPrimaryId.value = firstAvailable?.id ?? null;
    }
  }
});

// 🔹 تعیین variant نهایی
watch([selectedPrimaryId, selectedSecondaryId], ([primaryId, secondaryId]) => {
  if (!primaryId) {
    emit("update:selectedVariant", null);
    return;
  }

  if (secondaryRequired.value && !secondaryId) {
    emit("update:selectedVariant", null);
    return;
  }

  const variant = resolveVariant(primaryId, secondaryId);

  // 🔹 لایهٔ دفاعی: اگر variant مخفی یا ناموجود است، انتخاب نکن
  if (!variant || !isVariantVisible(variant) || !isVariantSelectable(variant)) {
    emit("update:selectedVariant", null);
    return;
  }

  emit("update:selectedVariant", variant.id);
});

watch(quantity, (newQuantity) => {
  emit("update:quantity", newQuantity);
});
</script>

<template>
  <div class="flex flex-col gap-4">
    <ProductVerityWeight
      v-if="primaryOptions.length"
      v-model="selectedPrimaryId"
      :options="primaryOptions"
      :label="primaryLabel"
      :show-error="showError && !selectedPrimaryId"
    />

    <ProductVerityWeight
      v-if="secondaryOptions.length"
      v-model="selectedSecondaryId"
      :options="secondaryOptions"
      :label="secondaryLabel"
      :show-error="showError && secondaryRequired && !selectedSecondaryId"
    />

    <ProductVerityCount v-model="quantity" />
    <span class="text-red-500" v-if="addToCartMessage">{{ addToCartMessage }}</span>
  </div>
</template>