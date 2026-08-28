<script setup>
import { useFavorites } from "../composables/useFavorites";
import { useToast } from "../composables/useToast";

const props = defineProps({
  city: { type: Object, required: true },
});

const { isFavorite, toggle } = useFavorites();
const { toast } = useToast();

function onFav() {
  const added = toggle(props.city.id);
  toast(added ? `已收藏 ${props.city.name}` : `已取消收藏 ${props.city.name}`, added ? "success" : "info");
}
</script>

<template>
  <router-link :to="`/city/${city.id}`" class="card">
    <div class="thumb">
      <img :src="city.cover" :alt="city.name" loading="lazy" />
      <span class="region">{{ city.region }}</span>
      <button
        class="fav"
        :class="{ active: isFavorite(city.id) }"
        title="收藏"
        @click.stop.prevent="onFav"
      >
        {{ isFavorite(city.id) ? "★" : "☆" }}
      </button>
    </div>
    <div class="body">
      <div class="name-row">
        <h3>{{ city.name }}</h3>
        <span class="en">{{ city.nameEn }}</span>
      </div>
      <p class="desc">{{ city.description }}</p>
      <div class="foot">
        <span class="tag">{{ city.country }}</span>
        <span class="go">查看攻略 →</span>
      </div>
    </div>
  </router-link>
</template>

<style scoped>
.card {
  display: block;
  background: var(--card);
  border-radius: var(--radius);
  overflow: hidden;
  box-shadow: var(--shadow);
  transition: transform 0.2s, box-shadow 0.2s;
  border: 1px solid var(--line);
}
.card:hover {
  transform: translateY(-4px);
  box-shadow: 0 16px 40px rgba(20, 40, 80, 0.14);
}
.thumb {
  position: relative;
  height: 180px;
  overflow: hidden;
}
.thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s;
}
.card:hover .thumb img {
  transform: scale(1.06);
}
.region {
  position: absolute;
  top: 12px;
  left: 12px;
  padding: 3px 10px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.45);
  color: #fff;
  font-size: 12px;
  backdrop-filter: blur(4px);
}
.fav {
  position: absolute;
  top: 10px;
  right: 12px;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.9);
  color: #9aa4b2;
  font-size: 22px;
  line-height: 1;
  display: grid;
  place-items: center;
  transition: transform 0.2s, color 0.2s;
}
.fav:hover {
  transform: scale(1.12);
}
.fav.active {
  color: #ffb200;
}
.body {
  padding: 16px 18px 18px;
}
.name-row {
  display: flex;
  align-items: baseline;
  gap: 8px;
}
.name-row h3 {
  font-size: 19px;
}
.en {
  color: var(--muted);
  font-size: 13px;
}
.desc {
  margin: 8px 0 14px;
  color: var(--muted);
  font-size: 14px;
}
.foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.go {
  color: var(--brand);
  font-size: 13px;
  font-weight: 600;
}
</style>
