import { defineStore } from "pinia";
import { ref } from "vue";
import { useApi } from "~/composables/api/useApi";

export const useCategoryStore = defineStore("category", () => {
  const { getShopFilters } = useApi();
  const menuItems = ref([]);
  const filters = ref(null);
  const loading = ref(false);
  const isLoaded = ref(false);
  let pending = null; // promise مشترک برای جلوگیری از درخواست تکراری

  const fetchMenuData = async ({ force = false } = {}) => {
    if (isLoaded.value && !force) return filters.value;
    if (pending) return pending;

    loading.value = true;
    pending = (async () => {
      try {
        const response = await getShopFilters();
        filters.value = response;

        // پشتیبانی از هر دو ساختار: { data: { categories } } یا { categories }
        const categories = response?.data?.categories || response?.categories || [];
        console.log("response",response);
        
        menuItems.value = categories.map((cat) => ({
          id: cat.id,
          label: cat.title,
          link: `/products?category_ids=${cat.id}`,
          subItems: (cat.sub_categories || []).map((subCat) => ({
            id: subCat.id,
            label: subCat.title,
            link: `/products?category_ids=${subCat.id}`,
          })),
        }));

        isLoaded.value = true;
        return response;
      } catch (error) {
        console.error("❌ Failed to fetch menu data:", error);
      } finally {
        loading.value = false;
        pending = null;
      }
    })();

    return pending;
  };

  const fetchFilters = async ({ force = false } = {}) => {
    await fetchMenuData({ force });
    return filters.value;
  };

  const clear = () => {
    filters.value = null;
    menuItems.value = [];
    isLoaded.value = false;
    pending = null;
  };

  return {
    menuItems,
    filters,
    loading,
    isLoaded,
    fetchMenuData,
    fetchFilters,
    clear,
  };
});