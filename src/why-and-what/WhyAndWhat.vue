<script setup lang="ts">
import { computed, ref } from "vue";
import PolicyCard from "./PolicyCard.vue";
import {
  freshBoard,
  maHTBoard,
  type Board,
  type Effect,
  type Policy,
  type Side,
} from "./presets";

const board = ref<Board | null>(null);
const over = ref<string | null>(null);

const bank = computed(
  () => board.value?.policies.filter((p) => p.quadrant === null || p.side === null) ?? [],
);
const inQuadrant = (q: number) => board.value!.policies.filter((p) => p.quadrant === q);
const onSide = (s: Side) => board.value!.policies.filter((p) => p.side === s);

const totals = computed(() => {
  let h = 0;
  let t = 0;
  for (const p of board.value?.policies ?? []) {
    if (p.side) {
      h += p.h;
      t += p.t;
    }
  }
  return { h, t };
});
// tilt follows the ↓/↑ arrows: the end whose net cost drops goes down; CSS rotation is clockwise, so a lower left end is negative
const tilt = computed(() => Math.max(-14, Math.min(14, (totals.value.h - totals.value.t) * 4)));

function find(e: DragEvent) {
  over.value = null;
  const id = e.dataTransfer?.getData("text/plain");
  return board.value!.policies.find((p) => p.id === id);
}

function dropQuadrant(e: DragEvent, q: number) {
  const p = find(e);
  if (p) p.quadrant = q;
}

function dropSide(e: DragEvent, s: Side) {
  const p = find(e);
  if (!p || p.side === s) return;
  // assume it lowers the cost on the end it was dropped on; re-dragging re-applies this
  p.h = s === "h" ? -1 : 0;
  p.t = s === "t" ? -1 : 0;
  p.side = s;
}

const cycle = (v: Effect): Effect => (v === -1 ? 0 : v === 0 ? 1 : -1);
const arrow = (v: Effect) => (v === -1 ? "↓" : v === 0 ? "–" : "↑");
const signed = (n: number) => (n > 0 ? `+${n}` : `${n}`);

const draft = ref({ name: "", note: "" });
function addPolicy() {
  const { name, note } = draft.value;
  if (!name.trim()) return;
  board.value!.policies.push({
    id: crypto.randomUUID(),
    name: name.trim(),
    note: note.trim(),
    quadrant: null,
    side: null,
    h: 0,
    t: 0,
  });
  draft.value = { name: "", note: "" };
}

const zone = (key: string) => ({
  onDragover: (e: DragEvent) => {
    e.preventDefault();
    over.value = key;
  },
  onDragleave: () => {
    if (over.value === key) over.value = null;
  },
});

const label =
  "w-full rounded-sm bg-transparent outline-none hover:bg-ink/5 focus:bg-white focus:ring-2 focus:ring-ink/25";
/** grid cells for quadrants 0–3; column/row 2 holds the axes */
const cell = [
  "col-start-1 row-start-1",
  "col-start-3 row-start-1",
  "col-start-1 row-start-3",
  "col-start-3 row-start-3",
];
const missing = (p: Policy) =>
  [p.quadrant === null && "grid", p.side === null && "scale"].filter(Boolean).join(" or the ");
</script>

<template>
  <!-- chooser -->
  <main v-if="!board" class="mx-auto max-w-2xl px-6 py-20">
    <a href="#" class="text-sm text-muted underline-offset-4 hover:text-ink hover:underline"
      >All tools</a
    >
    <h1 class="mt-4 text-4xl font-semibold tracking-tight">Why and What</h1>
    <p class="mt-3 text-lg text-muted">
      Sort each policy by why it fits, on a two-by-two grid, and by what happens to costs, on a
      scale.
    </p>
    <div class="mt-12 grid gap-4 sm:grid-cols-2">
      <button
        class="rounded-sm border border-line p-5 text-left hover:border-ink focus-visible:outline-2 focus-visible:outline-ink"
        @click="board = freshBoard()"
      >
        <div class="text-lg font-semibold">Start fresh</div>
        <div class="mt-1 text-muted">Empty bank; add your own policies and labels.</div>
      </button>
      <button
        class="rounded-sm border border-line p-5 text-left hover:border-ink focus-visible:outline-2 focus-visible:outline-ink"
        @click="board = maHTBoard()"
      >
        <div class="text-lg font-semibold">MA-H+T</div>
        <div class="mt-1 text-muted">Massachusetts housing + transportation policies.</div>
      </button>
    </div>
  </main>

  <!-- workspace -->
  <div v-else class="flex h-screen">
    <!-- bank -->
    <aside class="flex w-80 shrink-0 flex-col border-r border-line">
      <div class="border-b border-line p-4">
        <button
          class="text-sm text-muted underline-offset-4 hover:text-ink hover:underline"
          @click="board = null"
        >
          Start over
        </button>
        <input v-model="board.title" :class="label" class="mt-2 text-xl font-semibold" />
        <p class="mt-1 text-sm text-muted">Drag each policy onto the grid and onto the scale.</p>
      </div>
      <div class="flex-1 space-y-2 overflow-y-auto p-4">
        <PolicyCard v-for="p in bank" :key="p.id" :p="p">
          <template #footer>
            <p class="mt-1 text-xs text-muted">Not on the {{ missing(p) }} yet</p>
          </template>
        </PolicyCard>
        <p v-if="!bank.length" class="py-6 text-center text-sm text-muted">
          Every policy is placed. Add another below.
        </p>
      </div>
      <form class="space-y-2 border-t border-line p-4 text-sm" @submit.prevent="addPolicy">
        <input
          v-model="draft.name"
          placeholder="Policy name"
          class="w-full rounded-sm border border-line px-2 py-1.5 outline-none focus:border-ink"
        />
        <input
          v-model="draft.note"
          placeholder="Short note (optional)"
          class="w-full rounded-sm border border-line px-2 py-1.5 outline-none focus:border-ink"
        />
        <button
          class="w-full rounded-sm bg-ink px-4 py-1.5 font-medium text-white hover:bg-ink/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          Add policy
        </button>
      </form>
    </aside>

    <div class="grid min-w-0 flex-1 grid-cols-2 gap-10 overflow-y-auto p-8">
      <!-- WHY -->
      <section class="flex flex-col">
        <h2 class="text-2xl font-semibold tracking-tight">Why do it</h2>
        <input
          v-model="board.axes.yHigh"
          :class="label"
          class="mt-4 mb-2 w-auto! self-center field-sizing-content text-center font-semibold text-jobs"
        />
        <div class="grid flex-1 grid-cols-[1fr_auto_1fr] grid-rows-[1fr_auto_1fr]">
          <div
            v-for="(q, i) in board.quadrants"
            :key="i"
            v-bind="zone(`q${i}`)"
            class="flex min-h-48 flex-col rounded-sm bg-panel p-4"
            :class="[cell[i], over === `q${i}` && 'ring-2 ring-ink/40']"
            @drop="dropQuadrant($event, i)"
          >
            <input v-model="q.title" :class="label" class="mb-3 text-lg font-semibold" />
            <div class="space-y-2">
              <PolicyCard v-for="p in inQuadrant(i)" :key="p.id" :p="p">
                <button
                  class="text-muted hover:text-ink"
                  aria-label="Remove from grid"
                  title="Remove from grid"
                  @click="p.quadrant = null"
                >
                  ✕
                </button>
                <template v-if="p.side === null" #footer>
                  <p class="mt-1 text-xs text-muted">Not on the scale yet</p>
                </template>
              </PolicyCard>
            </div>
          </div>

          <!-- axes, drawn like the reference figure -->
          <div
            class="pointer-events-none relative col-start-2 row-span-3 row-start-1 mx-5 w-0.5 bg-ink"
          >
            <svg
              class="absolute top-0 left-1/2 size-3 -translate-x-1/2 -translate-y-1/2 fill-ink"
              viewBox="0 0 10 10"
            >
              <path d="M0 10 5 0 10 10z" />
            </svg>
            <svg
              class="absolute bottom-0 left-1/2 size-3 -translate-x-1/2 translate-y-1/2 rotate-180 fill-ink"
              viewBox="0 0 10 10"
            >
              <path d="M0 10 5 0 10 10z" />
            </svg>
          </div>
          <div class="col-span-3 col-start-1 row-start-2 py-3">
            <div class="flex justify-between gap-4 text-sm font-semibold">
              <input
                v-model="board.axes.xLow"
                :class="label"
                class="w-auto! field-sizing-content text-housing"
              />
              <input
                v-model="board.axes.xHigh"
                :class="label"
                class="w-auto! field-sizing-content text-right text-jobs"
              />
            </div>
            <div class="relative mt-1 h-0.5 bg-ink">
              <svg
                class="absolute top-1/2 left-0 size-3 -translate-x-1/2 -translate-y-1/2 -rotate-90 fill-ink"
                viewBox="0 0 10 10"
              >
                <path d="M0 10 5 0 10 10z" />
              </svg>
              <svg
                class="absolute top-1/2 right-0 size-3 translate-x-1/2 -translate-y-1/2 rotate-90 fill-ink"
                viewBox="0 0 10 10"
              >
                <path d="M0 10 5 0 10 10z" />
              </svg>
            </div>
          </div>
        </div>
        <input
          v-model="board.axes.yLow"
          :class="label"
          class="mt-2 w-auto! self-center field-sizing-content text-center font-semibold text-housing"
        />
      </section>

      <!-- WHAT HAPPENS -->
      <section class="flex flex-col">
        <h2 class="text-2xl font-semibold tracking-tight">What happens</h2>
        <div class="mt-4 grid flex-1 grid-cols-2 gap-4">
          <div
            v-for="s in ['h', 't'] as const"
            :key="s"
            v-bind="zone(s)"
            class="flex min-h-48 flex-col justify-end rounded-sm border-2 border-dashed p-3"
            :class="[
              s === 'h' ? 'border-housing/50' : 'border-transport/50',
              over === s && (s === 'h' ? 'bg-housing-tint/60' : 'bg-transport-tint/60'),
            ]"
            @drop="dropSide($event, s)"
          >
            <div class="space-y-2">
              <PolicyCard v-for="p in onSide(s)" :key="p.id" :p="p">
                <button
                  class="text-muted hover:text-ink"
                  aria-label="Remove from scale"
                  title="Remove from scale"
                  @click="p.side = null"
                >
                  ✕
                </button>
                <template #footer>
                  <div class="mt-2 flex items-center gap-1.5">
                    <button
                      class="rounded-sm border border-housing px-1.5 text-xs font-semibold text-housing hover:bg-housing-tint"
                      title="Effect on housing cost (click to change)"
                      @click="p.h = cycle(p.h)"
                    >
                      H{{ arrow(p.h) }}
                    </button>
                    <button
                      class="rounded-sm border border-transport px-1.5 text-xs font-semibold text-transport hover:bg-transport-tint"
                      title="Effect on transportation cost (click to change)"
                      @click="p.t = cycle(p.t)"
                    >
                      T{{ arrow(p.t) }}
                    </button>
                    <span v-if="p.quadrant === null" class="ml-auto text-xs text-muted"
                      >Not on the grid yet</span
                    >
                  </div>
                </template>
              </PolicyCard>
            </div>
            <p v-if="!onSide(s).length" class="py-6 text-center text-sm text-muted">
              Drop policies that act on
              {{ (s === "h" ? board.scale.h : board.scale.t).toLowerCase() }}
            </p>
          </div>
        </div>

        <!-- seesaw: pivots on the beam's bottom edge, which rests on the fulcrum tip -->
        <div class="mt-12 shrink-0 px-[6%]">
          <div
            class="origin-bottom transition-transform duration-500 motion-reduce:transition-none"
            :style="{ transform: `rotate(${tilt}deg)` }"
          >
            <div class="flex items-end justify-between">
              <div
                class="w-[40%] rounded-sm border-2 border-housing bg-housing-tint px-2 py-3 text-center text-housing"
              >
                <input v-model="board.scale.h" :class="label" class="text-center font-semibold" />
                <div class="text-sm">net {{ signed(totals.h) }}</div>
              </div>
              <div
                class="w-[40%] rounded-sm border-2 border-transport bg-transport-tint px-2 py-3 text-center text-transport"
              >
                <input v-model="board.scale.t" :class="label" class="text-center font-semibold" />
                <div class="text-sm">net {{ signed(totals.t) }}</div>
              </div>
            </div>
            <div class="h-2 bg-ink"></div>
          </div>
          <svg class="mx-auto block w-32" viewBox="0 0 128 64" aria-hidden="true">
            <path d="M64 1 100 62H28z" class="fill-panel stroke-ink" stroke-width="2" />
            <path d="M0 63h128" class="stroke-ink" stroke-width="2" />
          </svg>
        </div>
        <p class="mx-auto mt-4 max-w-prose text-center text-sm text-muted">
          Click H or T on a policy to set its effect: ↓ lowers the cost, ↑ raises it, – has little
          effect. The end whose cost drops sinks.
        </p>
      </section>
    </div>
  </div>
</template>
