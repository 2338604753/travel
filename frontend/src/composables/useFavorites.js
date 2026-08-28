import { ref, computed } from "vue";

const KEY = "travel-favorites";

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

const favorites = ref(load());

function persist() {
  localStorage.setItem(KEY, JSON.stringify(favorites.value));
}

export function useFavorites() {
  const count = computed(() => favorites.value.length);

  function isFavorite(id) {
    return favorites.value.includes(id);
  }

  function toggle(id) {
    const i = favorites.value.indexOf(id);
    if (i >= 0) favorites.value.splice(i, 1);
    else favorites.value.push(id);
    persist();
    return i < 0; // 返回是否新增
  }

  return { favorites, count, isFavorite, toggle };
}
