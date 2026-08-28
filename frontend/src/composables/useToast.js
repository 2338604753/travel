import { reactive } from "vue";

const toasts = reactive([]);
let seq = 0;

function toast(message, type = "info") {
  const id = ++seq;
  toasts.push({ id, message, type, show: false });
  // 触发进场动画
  setTimeout(() => {
    const t = toasts.find((x) => x.id === id);
    if (t) t.show = true;
  }, 20);

  const duration = type === "error" ? 3500 : 2200;
  setTimeout(() => {
    const i = toasts.findIndex((x) => x.id === id);
    if (i >= 0) toasts.splice(i, 1);
  }, duration);
}

export function useToast() {
  return { toasts, toast };
}
