<template>
  <nav
    dir="rtl"
    class="fixed bottom-0 left-0 right-0 z-40 lg:hidden bg-white border-t border-gray-200 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] pb-[env(safe-area-inset-bottom)]"
  >
    <div class="grid grid-cols-4 h-16">
      <!-- منو -->
      <button
        @click="toggleMenu"
        class="flex flex-col items-center justify-center gap-1 transition-colors duration-200"
        :class="isMobileMenuOpen ? 'text-pink-500' : 'text-gray-500 hover:text-gray-900'"
      >
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"
            d="M4 6h16M4 12h16M4 18h16" />
        </svg>
        <span class="text-[10px] font-medium">منو</span>
      </button>

      <!-- فروشگاه -->
      <NuxtLink
        to="/products"
        class="flex flex-col items-center justify-center gap-1 transition-colors duration-200"
        :class="isActive('/products') ? 'text-pink-500' : 'text-gray-500 hover:text-gray-900'"
      >
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"
            d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.3 4.6A1 1 0 005.6 19H19M9 22a1 1 0 100-2 1 1 0 000 2zm8 0a1 1 0 100-2 1 1 0 000 2z" />
        </svg>
        <span class="text-[10px] font-medium">فروشگاه</span>
      </NuxtLink>

      <!-- سبد خرید -->
      <NuxtLink
        to="/cart"
        class="relative flex flex-col items-center justify-center gap-1 transition-colors duration-200"
        :class="isActive('/cart') ? 'text-pink-500' : 'text-gray-500 hover:text-gray-900'"
      >
        <div class="relative">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"
              d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.3 4.6A1 1 0 005.6 19H19M9 22a1 1 0 100-2 1 1 0 000 2zm8 0a1 1 0 100-2 1 1 0 000 2z" />
          </svg>
          <span
            v-if="cartCount > 0"
            class="absolute -top-1.5 -left-2 min-w-[16px] h-4 px-1 rounded-full bg-pink-500 text-white text-[9px] font-bold flex items-center justify-center"
          >
            {{ cartCount > 99 ? '99+' : cartCount }}
          </span>
        </div>
        <span class="text-[10px] font-medium">سبد خرید</span>
      </NuxtLink>

      <!-- حساب کاربری / ورود -->
      <button
        v-if="!user"
        @click="showLoginModal"
        class="flex flex-col items-center justify-center gap-1 text-gray-500 hover:text-gray-900 transition-colors duration-200"
      >
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"
            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
        <span class="text-[10px] font-medium">ورود</span>
      </button>

      <NuxtLink
        v-else
        to="/panel"
        class="flex flex-col items-center justify-center gap-1 transition-colors duration-200"
        :class="isActive('/panel') ? 'text-pink-500' : 'text-gray-500 hover:text-gray-900'"
      >
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"
            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
        <span class="text-[10px] font-medium">حساب من</span>
      </NuxtLink>
    </div>
  </nav>

  <!-- Login Modal -->
  <AuthLoginModal v-if="loginModal" />
</template>

<script setup>
import { computed, onMounted, onUnmounted } from "vue";
import { storeToRefs } from "pinia";
import { useSettingStore } from "~/store/settings";
import { useAuth } from "~/composables/useAuth";
import { useMobileMenu } from "~/composables/useMobileMenu";

const settingStore = useSettingStore();
const { user } = storeToRefs(settingStore);

const { loginModal } = useAuth();
const { isMobileMenuOpen, toggleMenu } = useMobileMenu();

const route = useRoute();

// شمارنده سبد خرید — دقیقاً مثل هدر شما
const cartCount = ref(0);

const readCartCount = () => {
  if (typeof window === "undefined") return 0;
  try {
    const summary = JSON.parse(localStorage.getItem("cart-summary") || "{}");
    if (typeof summary.totalQuantity === "number") return summary.totalQuantity;
    const guestCart = JSON.parse(localStorage.getItem("guest-cart") || "{}");
    const items = guestCart.items || [];
    return items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
  } catch {
    return 0;
  }
};

const syncCartCount = () => {
  cartCount.value = readCartCount();
};

onMounted(() => {
  syncCartCount();
  window.addEventListener("storage", syncCartCount);
  window.addEventListener("cart-updated", syncCartCount);
});

onUnmounted(() => {
  window.removeEventListener("storage", syncCartCount);
  window.removeEventListener("cart-updated", syncCartCount);
});

const isActive = (path) => {
  if (path === "/") return route.path === "/";
  return route.path.startsWith(path);
};

function showLoginModal() {
  localStorage.setItem("lastPage", route.fullPath);
  loginModal.value = route.fullPath;
}
</script>