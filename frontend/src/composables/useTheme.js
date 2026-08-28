import { ref } from "vue";

const THEME_KEY = "travel-theme";
const theme = ref(localStorage.getItem(THEME_KEY) || "light");

function apply(t) {
  theme.value = t;
  localStorage.setItem(THEME_KEY, t);
  document.documentElement.setAttribute("data-theme", t);
}

// 首次加载即应用主题
apply(theme.value);

export function useTheme() {
  function toggle() {
    apply(theme.value === "light" ? "dark" : "light");
  }
  return { theme, toggle, apply };
}
