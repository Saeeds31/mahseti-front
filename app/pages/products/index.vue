<template>
  <main class="container mx-auto md:p-6" dir="rtl">
    <sharedBreadCrumb :items="[{ label: 'محصولات', href: '/products' }]" />

    <section class="flex flex-col lg:flex-row gap-6 mt-10">
      <!-- سایدبار فیلتر -->
      <ProductsAside class="hidden lg:block" v-model:selectedCategories="filters.categories"
        v-model:selectedWeight="filters.weights" v-model:onlyAvailable="filters.inStock"
        v-model:priceRange="filters.priceRange" v-model:query="filters.search" @apply-filter="applyFilters" />

      <!-- نمایش محصولات -->
      <div class="flex-1">
        <ProductsSort class="hidden lg:block" :model-value="sortBy" @update:modelValue="onSortChange" />

        <ProductsFilterMobile class="lg:hidden" v-model:selectedCategories="filters.categories"
          v-model:selectedWeight="filters.weights" v-model:onlyAvailable="filters.inStock"
          v-model:priceRange="filters.priceRange" v-model:query="filters.search" :sortBy="sortBy"
          @update:sortBy="(v) => (sortBy = v)" @apply-filter="applyFilters" />

        <div v-if="pending" class="text-center text-gray-500 mt-6">
          <SharedLoadingSpinner size="lg" />
        </div>

        <div v-else-if="error" class="text-center text-red-500 mt-6">
          خطا در دریافت محصولات
        </div>

        <div v-else-if="!products?.length" class="text-center text-gray-500 mt-6">
          محصولی یافت نشد.
        </div>

        <div v-else id="productList" class="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-md:gap-3 mt-6">
          <SharedProductCard v-for="item in products" :key="item.id" :product="item" />
        </div>

        <ProductsPagination v-if="!pending && !error && products?.length" :model-value="currentPage"
          :total-pages="totalPages" class="mt-6" @update:modelValue="onPageChange" />
      </div>
    </section>
  </main>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useApi } from "@/composables/api/useApi";
import { usePageLoading } from "@/composables/usePageLoading";

const { getProducts, getBase } = useApi();
const { fetchWishlist } = useWishlist();
const { loadPageWithBase } = usePageLoading();
const route = useRoute();
const router = useRouter();

// ---------- خواندن state از URL ----------
const toNumberArray = (v) =>
  v ? String(v).split(",").filter(Boolean).map(Number) : [];

function readFiltersFromQuery(q) {
  return {
    search: q.search || "",
    categories: toNumberArray(q.category_ids),
    weights: toNumberArray(q.attribute_value_ids),
    inStock: q.in_stock === "1",
    priceRange: [
      q.min_price ? Number(q.min_price) : "",
      q.max_price ? Number(q.max_price) : "",
    ],
  };
}

const filters = ref(readFiltersFromQuery(route.query));
const sortBy = ref(route.query.sort_by || "newest");
const currentPage = ref(Number(route.query.page) || 1);

// پارامترهای API مستقیم از URL ساخته می‌شن
const apiParams = computed(() => {
  const q = route.query;
  return {
    search: q.search || undefined,
    in_stock: q.in_stock === "1" ? 1 : undefined,
    min_price: q.min_price || undefined,
    max_price: q.max_price || undefined,
    category_ids: q.category_ids || undefined,
    weight: q.weight || undefined,
    sort_by: q.sort_by || undefined,
    page: q.page || undefined,
  };
});

// ---------- دریافت محصولات ----------
const pending = ref(true);
const error = ref(null);
const data = ref(null);

async function fetchProducts(message, withBase = false) {
  pending.value = true;
  error.value = null;
  try {
    const tasks = [
      async () => {
        const response = await getProducts(apiParams.value);
        data.value = response;
        return response;
      },
    ];
    if (withBase) tasks.push(async () => await fetchWishlist());

    await loadPageWithBase(tasks, message, withBase ? getBase : undefined);
  } catch (err) {
    error.value = err;
    console.error("خطا در بارگذاری محصولات:", err);
  } finally {
    pending.value = false;
  }
}

await fetchProducts("در حال بارگذاری محصولات...", true);

const products = computed(() => data.value?.data?.data || []);
const totalPages = computed(() => data.value?.data?.last_page || 1);

// ---------- ساخت query و ناوبری (تنها یک نقطه) ----------
function buildQuery({ resetPage = true } = {}) {
  const f = filters.value;
  const query = {};

  if (f.search) query.search = f.search;
  if (f.inStock) query.in_stock = "1";
  if (f.priceRange[0] !== "" && f.priceRange[0] != null)
    query.min_price = String(f.priceRange[0]);
  if (f.priceRange[1] !== "" && f.priceRange[1] != null)
    query.max_price = String(f.priceRange[1]);
  if (f.categories.length) query.category_ids = f.categories.join(",");
  if (f.weights.length) query.weight = f.weights.join(",");
  if (sortBy.value && sortBy.value !== "newest") query.sort_by = sortBy.value;
  if (!resetPage && currentPage.value > 1) query.page = String(currentPage.value);

  return query;
}

function applyFilters() {
  currentPage.value = 1;
  router.push({ query: buildQuery({ resetPage: true }) });
}

function onSortChange(value) {
  sortBy.value = value;
  applyFilters();
}

function onPageChange(page) {
  currentPage.value = page;
  router.push({ query: buildQuery({ resetPage: false }) });
}

// ---------- تنها watch: همگام‌سازی با URL و دریافت دوباره ----------
watch(
  () => route.query,
  (q) => {
    const next = readFiltersFromQuery(q);
    if (JSON.stringify(next) !== JSON.stringify(filters.value)) {
      filters.value = next;
    }
    const nextSort = q.sort_by || "newest";
    if (nextSort !== sortBy.value) sortBy.value = nextSort;

    const nextPage = Number(q.page) || 1;
    if (nextPage !== currentPage.value) currentPage.value = nextPage;

    fetchProducts("در حال بارگذاری مجدد...");
  },
);
</script>