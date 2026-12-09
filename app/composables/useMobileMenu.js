// composables/useMobileMenu.js
const isMobileMenuOpen = ref(false);

export const useMobileMenu = () => {
  const openMenu = () => {
    isMobileMenuOpen.value = true;
  };
  const closeMenu = () => {
    isMobileMenuOpen.value = false;
  };
  const toggleMenu = () => {
    isMobileMenuOpen.value = !isMobileMenuOpen.value;
  };
  return { isMobileMenuOpen, openMenu, closeMenu, toggleMenu };
};