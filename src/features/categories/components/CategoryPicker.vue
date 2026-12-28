<script setup lang="ts">
import { computed, ref } from 'vue'
import { Check, ChevronDown, Plus, Search } from 'lucide-vue-next'

import { BaseButton, BaseInput, ToneDot, tapFeedback } from 'rei-kit'
import { toneClasses } from '@/shared/lib/tones'
import { readRecentCategories } from '@/features/transactions/recent'
import { foldForSearch } from '../search'
import { useCategories, useCreateCategory, useCategoryTree } from '../categories.queries'
import type { Category, Direction } from '../category.types'

/**
 * Picking where the money went, in one gesture where possible.
 *
 * Three ways in, in the order they are quickest. Recent categories are chips,
 * because the same handful account for most entries. Typing narrows everything
 * at once — one letter is usually enough, and a match under a collapsed heading
 * still surfaces. The tree is the complete list for when neither helps.
 *
 * Adding a category is inline: a trip to Settings mid-entry is how an entry
 * stops taking five seconds.
 */
const { direction } = defineProps<{ direction: Direction }>()

const selected = defineModel<string | null>({ required: true })

const { data: categories } = useCategories()
const { tree } = useCategoryTree(() => direction)
const create = useCreateCategory()

const byId = computed(() => new Map((categories.value ?? []).map((row) => [row.id, row])))

/**
 * The chips: recently used first, then the top of the tree to fill the row.
 *
 * A recent id whose category has since been archived or deleted is dropped
 * rather than rendered as a blank chip.
 */
const chips = computed<Category[]>(() => {
  const recent = readRecentCategories(direction)
    .map((id) => byId.value.get(id))
    .filter((category): category is Category => category?.direction === direction)

  const seen = new Set(recent.map((category) => category.id))
  const filler: Category[] = []

  for (const node of tree.value) {
    const candidates = node.children.length > 0 ? node.children : [node.category]

    for (const candidate of candidates) {
      if (recent.length + filler.length >= 6) break
      if (seen.has(candidate.id)) continue

      seen.add(candidate.id)
      filler.push(candidate)
    }
  }

  return [...recent, ...filler].slice(0, 6)
})

/** What the user is typing to narrow the list. */
const search = ref('')

const query = computed(() => foldForSearch(search.value.trim()))

/** Matching categories across the whole tree, parents and children alike. */
const matches = computed<Category[]>(() => {
  if (query.value === '') return []

  const found: Category[] = []

  for (const node of tree.value) {
    if (foldForSearch(node.category.name).includes(query.value)) found.push(node.category)

    for (const child of node.children) {
      if (foldForSearch(child.name).includes(query.value)) found.push(child)
    }
  }

  return found
})

/**
 * The tree, narrowed to what the search found.
 *
 * A heading is kept when it matches itself or when any of its children do, so
 * typing "kon" leaves Food on screen with Konbini under it rather than an
 * orphaned row with no context.
 */
const visibleTree = computed(() => {
  if (query.value === '') return tree.value

  return tree.value
    .map((node) => {
      const headingMatches = foldForSearch(node.category.name).includes(query.value)
      const children = node.children.filter((child) =>
        foldForSearch(child.name).includes(query.value),
      )

      return headingMatches ? node : { ...node, children }
    })
    .filter(
      (node) => foldForSearch(node.category.name).includes(query.value) || node.children.length > 0,
    )
})

function select(id: string | null) {
  tapFeedback()
  selected.value = id
  // The list has done its job; leaving the query up would hide everything else
  // if the user changes their mind.
  search.value = ''
}

/** Enter picks the single remaining match — the fast path for a typed search. */
function selectFirstMatch() {
  const only = matches.value[0]
  if (only) select(only.id)
}

/** The whole tree, on request: open by default it pushed Save off the screen. */
const treeOpen = ref(false)

/** Inline creation. Collapsed until asked for, so it never crowds the chips. */
const adding = ref(false)
const newName = ref('')
const nameError = ref('')

async function addCategory() {
  const name = (newName.value || search.value).trim()

  if (name === '') {
    nameError.value = 'validation.nameRequired'
    return
  }

  if (name.length > 40) {
    nameError.value = 'validation.nameTooLong'
    return
  }

  nameError.value = ''

  const category = await create.mutateAsync({
    name,
    direction,
    tone: 'slate',
    // After everything the seed inserted, so a new category lands at the end
    // rather than in the middle of a list the user already knows.
    sort_order: (categories.value?.length ?? 0) + 1,
  })

  selected.value = category.id
  newName.value = ''
  search.value = ''
  adding.value = false
}
</script>

<template>
  <div class="flex flex-col gap-3">
    <!-- Above the chips, because typing is the fastest route once the list is
         longer than the six that fit on a row. -->
    <!-- The kit's field, since rei-kit 3.1.0 gave it a `#prefix` slot: the
         icon and the input are one row inside one border, which is what the
         hand-written version was for. `--radius-card` is scoped here rather
         than a class, because a utility would lose to the kit's own — the
         token is the documented way to reshape one component.

         Adopting it also fixed something: the hand-written input was
         `text-sm`, and iOS zooms the viewport when it focuses anything under
         16px and never zooms back. The kit's field holds the floor. -->
    <BaseInput
      v-model="search"
      type="search"
      :label="$t('category.searchPlaceholder')"
      label-hidden
      size="sm"
      class="[--radius-card:9999px]"
      :placeholder="$t('category.searchPlaceholder')"
      autocomplete="off"
      enterkeyhint="done"
      @keydown.enter.prevent="selectFirstMatch"
    >
      <template #prefix>
        <Search class="text-ink-soft size-4 shrink-0" aria-hidden="true" />
      </template>
    </BaseInput>

    <!-- What the search found, flat: under a search the tree's shape is noise,
         and the answer is usually the first row. -->
    <div v-if="query" class="flex flex-wrap gap-1.5">
      <BaseButton
        v-for="match in matches"
        :key="match.id"
        variant="secondary"
        pill
        size="sm"
        class="min-h-10 gap-1.5"
        :pressed="selected === match.id"
        @click="select(match.id)"
      >
        <ToneDot :fill="toneClasses(match.tone).fill" />
        {{ match.name }}
      </BaseButton>

      <BaseButton
        v-if="matches.length === 0"
        variant="secondary"
        pill
        size="sm"
        class="min-h-10 gap-1.5"
        @click="addCategory"
      >
        <Plus class="size-3.5" aria-hidden="true" />
        {{ $t('category.createNamed', { name: search.trim() }) }}
      </BaseButton>
    </div>

    <div v-else class="flex flex-wrap gap-1.5">
      <BaseButton
        v-for="category in chips"
        :key="category.id"
        variant="secondary"
        pill
        size="sm"
        class="min-h-10 gap-1.5"
        :pressed="selected === category.id"
        @click="select(category.id)"
      >
        <ToneDot :fill="toneClasses(category.tone).fill" />
        {{ category.name }}
      </BaseButton>

      <BaseButton
        variant="secondary"
        pill
        size="sm"
        class="min-h-10 gap-1.5"
        :aria-expanded="adding"
        @click="adding = !adding"
      >
        <Plus class="size-3.5" aria-hidden="true" />
        {{ $t('common.add') }}
      </BaseButton>
    </div>

    <div v-if="adding" class="flex items-end gap-2">
      <div class="flex-1">
        <BaseInput
          v-model="newName"
          :label="$t('category.name')"
          :placeholder="$t('category.namePlaceholder')"
          :error="nameError ? $t(nameError) : ''"
          label-hidden
        />
      </div>

      <BaseButton size="sm" :loading="create.isPending.value" @click="addCategory">
        {{ $t('common.save') }}
      </BaseButton>
    </div>

    <!-- The full tree. Headings are pickable too: not every expense belongs
         under a child, and forcing one would invent detail nobody meant. -->
    <BaseButton
      v-if="!query"
      variant="quiet"
      size="xs"
      class="min-h-11 self-start"
      :aria-expanded="treeOpen"
      @click="treeOpen = !treeOpen"
    >
      <ChevronDown
        class="size-4 transition-transform"
        :class="{ 'rotate-180': treeOpen }"
        aria-hidden="true"
      />
      {{ $t('category.showAll') }}
    </BaseButton>

    <div v-if="treeOpen && !query" class="border-hair max-h-56 overflow-y-auto rounded-xl border">
      <ul class="divide-hair divide-y">
        <li v-for="node in visibleTree" :key="node.category.id">
          <BaseButton
            variant="row"
            class="font-medium"
            :pressed="selected === node.category.id"
            @click="select(node.category.id)"
          >
            <ToneDot :fill="toneClasses(node.category.tone).fill" />
            <span class="flex-1 text-left">{{ node.category.name }}</span>
            <Check
              v-if="selected === node.category.id"
              class="text-primary size-4"
              aria-hidden="true"
            />
          </BaseButton>

          <BaseButton
            v-for="child in node.children"
            :key="child.id"
            variant="row"
            size="sm"
            class="pl-9"
            :pressed="selected === child.id"
            @click="select(child.id)"
          >
            <span class="flex-1 text-left">{{ child.name }}</span>
            <Check v-if="selected === child.id" class="text-primary size-4" aria-hidden="true" />
          </BaseButton>
        </li>
      </ul>
    </div>

    <BaseButton
      v-if="selected !== null"
      variant="link"
      size="xs"
      class="text-ink-soft hover:text-ink self-start"
      @click="select(null)"
    >
      {{ $t('transaction.noCategory') }}
    </BaseButton>
  </div>
</template>

<style scoped>
@reference "@/assets/main.css";

/* Safari draws its own clear button, which lands on top of the border. */
input[type='search']::-webkit-search-cancel-button {
  -webkit-appearance: none;
}
</style>
