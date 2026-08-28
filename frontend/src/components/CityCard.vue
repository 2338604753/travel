<script setup>
defineProps({
  city: { type: Object, required: true },
});
</script>

<template>
  <router-link :to="`/city/${city.id}`" class="card">
    <div class="thumb">
      <img :src="city.cover" :alt="city.name" loading="lazy" />
      <span class="region">{{ city.region }}</span>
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
