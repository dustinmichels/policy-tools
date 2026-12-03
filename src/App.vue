<script setup lang="ts">
import { ref } from "vue";
import WhyAndWhat from "./why-and-what/WhyAndWhat.vue";

const hash = ref(location.hash);
addEventListener("hashchange", () => (hash.value = location.hash));
</script>

<template>
  <WhyAndWhat v-if="hash === '#/why-and-what'" />
  <main v-else class="mx-auto max-w-2xl px-6 py-20">
    <h1 class="text-4xl font-semibold tracking-tight">Dusty's Policy Tools</h1>
    <p class="mt-3 text-lg text-muted">Tools for considering policies and their impacts</p>
    <ul class="mt-12 border-y border-line">
      <li>
        <a
          href="#/why-and-what"
          class="group block py-5 focus-visible:outline-2 focus-visible:outline-ink"
        >
          <span class="text-lg font-semibold decoration-2 underline-offset-4 group-hover:underline"
            >Why and What</span
          >
          <span class="mt-1 block text-muted"
            >Place policies on a why-grid and a what-happens scale.</span
          >
        </a>
      </li>
    </ul>
  </main>
</template>
