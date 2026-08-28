import { createRouter, createWebHistory } from "vue-router";
import Home from "../views/Home.vue";
import CityDetail from "../views/CityDetail.vue";
import Generate from "../views/Generate.vue";

const routes = [
  { path: "/", name: "home", component: Home },
  { path: "/city/:id", name: "city", component: CityDetail },
  { path: "/generate", name: "generate", component: Generate },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
