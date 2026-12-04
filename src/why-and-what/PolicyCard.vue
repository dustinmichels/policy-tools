<script setup lang="ts">
import type { Policy } from "./presets";

defineProps<{ p: Policy; hideNote?: boolean }>();
</script>

<template>
  <div
    draggable="true"
    class="cursor-grab rounded-sm border border-line bg-white px-3 py-2 active:cursor-grabbing"
    @dragstart="$event.dataTransfer!.setData('text/plain', p.id)"
  >
    <div class="flex items-start gap-2">
      <div class="min-w-0 flex-1">
        <div class="leading-snug font-semibold">{{ p.name }}</div>
        <div v-if="p.note && !hideNote" class="text-sm leading-snug text-muted">{{ p.note }}</div>
      </div>
      <slot />
    </div>
    <slot name="footer" />
  </div>
</template>
