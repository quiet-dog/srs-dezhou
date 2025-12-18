<script setup lang="ts">
import { RouterView } from 'vue-router';
import menus from "@/config/menus.json";
import { ref } from 'vue';
const defaultMenu = ref(menus[0].path);
</script>

<template>
  <VLayout>
    <VAppBar>
      <VBtnToggle @update:model-value="(val) => $router.push(val)" v-model="defaultMenu" color="deep-purple-accent-3"
        rounded="0" group>
        <VBtn v-for="menu in menus" :key="menu.path" :value="menu.path">{{ menu.name }}</VBtn>
      </VBtnToggle>
    </VAppBar>

    <VMain>
      <RouterView />
    </VMain>
  </VLayout>
</template>

<style scoped></style>
