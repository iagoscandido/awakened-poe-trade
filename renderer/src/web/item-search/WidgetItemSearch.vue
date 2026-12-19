<template>
  <Widget :config="config" :move-handles="['tl', 'bl']" :removable="false" :inline-edit="false">
    <div class="widget-default-style flex flex-col p-1 gap-1" style="min-width: 24rem;">
      <transition-group v-if="selected.length"
        tag="div" :class="$style.selectedItems"
        :enter-active-class="$style.selectedItemEnter">
        <button v-for="item in selected" :key="item.info.refName + item.discr"
          :class="$style.selectedItem"
          @click="selectedItemClick($event, item)">
          <ItemQuickPrice
            :item-img="item.info.icon"
            :price="item.price"
            currency-text />
          <div :class="$style.name">{{ item.info.name }}</div>
          <div v-if="item.discr" :class="$style.name">{{ t(item.discr) }}</div>
        </button>
      </transition-group>
      <UiTimeout v-if="!showSearch"
        ref="showTimeout"
        @timeout="makeInvisible"
        class="self-center" :ms="4000" />
      <div v-else :class="$style.searchWrapper">
        <div class="flex gap-x-1 p-1">
          <input type="text" :placeholder="t(':input')" class="rounded bg-gray-900 px-1 flex-1"
            v-model="searchValue">
          <button @click="clearSelectedItems" class="btn"><i class="fas fa-times" /> {{ t(':reset') }}</button>
        </div>
        <div class="flex gap-x-2 px-2 mb-px1 py-1">
          <span>{{ t(':heist_target') }}</span>
          <div class="flex gap-x-1">
            <button :class="{ 'border': (typeFilter === 'gem') }" class="rounded px-2 bg-gray-900"
              @click="typeFilter = 'gem'">{{ t(':target_gem') }}</button>
            <button :class="{ 'border': (typeFilter === 'replica') }" class="rounded px-2 bg-gray-900"
              @click="typeFilter = 'replica'">{{ t(':target_replica') }}, <span class="line-through text-gray-600">Base items</span></button>
          </div>
        </div>
        <div class="flex flex-col">
          <div v-for="item in (results || [])" :key="item.name"
            :class="$style.searchItem">
            <img :src="item.icon" :class="$style.icon">
            <div class="flex flex-col">
              <div :class="$style.name">{{ item.name }}</div>
              <div :class="$style.selectButtons">
                <template v-if="item.gem">
                  <button v-for="altQuality in []" :key="altQuality"
                    @click="selectItem(item, { altQuality })"
                    >{{ t(altQuality) }}</button>
                </template>
                <template v-else-if="item.unique">
                  <button @click="selectItem(item, { unique: true })"
                    >{{ t('Select') }}</button>
                </template>
              </div>
            </div>
          </div>
          <div v-if="results === false"
            :class="$style.searchMessage"><i class="fas fa-search" /> {{ t(':too_many') }}</div>
          <div v-else-if="!results.length"
            :class="$style.searchMessage"><i class="fas fa-exclamation-triangle" /> {{ t(':not_found') }}</div>
        </div>
      </div>
    </div>
  </Widget>
</template>

<script lang="ts">
import { BaseType, ITEM_BY_TRANSLATED, ALTQ_GEM_NAMES, REPLICA_UNIQUE_NAMES } from '@/assets/data'
import type { WidgetSpec } from '../overlay/interfaces'
import { ItemSearchWidget } from './widget.js'
import { findItems, fuzzyFindHeistGem, useSelectedItems, type ISelectedItem } from './search-logic'

export default {
  widget: {
    type: 'item-search',
    instances: 'single',
    initInstance: (): ItemSearchWidget => {
      return {
        wmId: 0,
        wmType: 'item-search',
        wmTitle: '{icon=fa-search}',
        wmWants: 'hide',
        wmZorder: null,
        wmFlags: ['invisible-on-blur'],
        anchor: {
          pos: 'tl',
          x: 10,
          y: 20
        },
        ocrGemsKey: null
      }
    }
  } satisfies WidgetSpec
}
</script>

<script setup lang="ts">
import { shallowRef, computed, nextTick, inject } from 'vue'
import { useI18nNs } from '@/web/i18n'
import { WidgetManager } from '../overlay/interfaces'
import { usePoeninja } from '@/web/background/Prices'
import { Host } from '@/web/background/IPC'
import { createVirtualItem, ItemRarity } from '@/parser/ParsedItem'
import { ItemCategory } from '@/parser'

import ItemQuickPrice from '@/web/ui/ItemQuickPrice.vue'
import Widget from '../overlay/Widget.vue'
import UiTimeout from '@/web/ui/UiTimeout.vue'

const props = defineProps<{
  config: ItemSearchWidget
}>()

const wm = inject<WidgetManager>('wm')!
const { t } = useI18nNs('item_search')
const { findPriceByQuery, autoCurrency, queuePricesFetch } = usePoeninja()

const showTimeout = shallowRef<{ reset: () => void } | null>(null)

nextTick(() => {
  props.config.wmFlags = ['invisible-on-blur']
})

const searchValue = shallowRef('')
const { items: selected, addItem, clearItems } = useSelectedItems()

const typeFilter = shallowRef<'gem' | 'replica'>('gem')

Host.onEvent('MAIN->CLIENT::ocr-text', (e) => {
  if (e.target !== 'heist-gems') return

  for (const para of e.paragraphs) {
    const res = fuzzyFindHeistGem(para)
    selectItem(
      ITEM_BY_TRANSLATED('GEM', res.name)![0],
      { altQuality: res.altQuality, withTimeout: true }
    )
  }
})

function selectItem (item: BaseType, opts: { altQuality?: string, unique?: true, withTimeout?: true }) {
  queuePricesFetch()

  let price: ReturnType<typeof findPriceByQuery>
  if (opts.altQuality) {
    price = findPriceByQuery({
      ns: item.namespace,
      name: `${opts.altQuality} ${item.refName}`,
      variant: '1'
    })
  } else {
    price = findPriceByQuery({
      ns: item.namespace,
      name: item.refName,
      variant: item.unique!.base
    })
  }
  const isAdded = addItem({
    info: item,
    discr: opts.altQuality,
    chaos: price?.chaos,
    price: (price != null) ? autoCurrency(price.chaos) : undefined
  })
  if (isAdded && opts.withTimeout) {
    showTimeout.value?.reset()
    props.config.wmFlags = []
  }
  searchValue.value = ''
}

const results = computed(() => {
  if (typeFilter.value === 'gem') {
    return findItems({
      search: searchValue.value,
      namespace: 'GEM',
      itemNames: ALTQ_GEM_NAMES
    })
  } else {
    return findItems({
      search: searchValue.value,
      namespace: 'UNIQUE',
      itemNames: REPLICA_UNIQUE_NAMES
    })
  }
})

function clearSelectedItems () {
  clearItems()
  props.config.wmFlags = ['invisible-on-blur']
}

const showSearch = wm.active

function makeInvisible () {
  props.config.wmFlags = ['invisible-on-blur']
}

function selectedItemClick (e: MouseEvent, item: ISelectedItem) {
  const parsed = (item.info.namespace === 'GEM')
    ? createVirtualItem({
        category: ItemCategory.Gem,
        info: item.info,
        gemLevel: 1
      })
    : createVirtualItem({
        rarity: ItemRarity.Unique,
        info: item.info
      })

  Host.selfDispatch({
    name: 'MAIN->CLIENT::item-text',
    payload: {
      clipboard: parsed.rawText,
      item: parsed,
      position: { x: e.clientX, y: e.clientY },
      focusOverlay: true,
      target: 'price-check'
    }
  })
}
</script>

<style lang="postcss" module>
.searchItem {
  display: flex;
  padding-left: theme('spacing.1');
  padding-top: theme('spacing.1');

  &:hover {
    background: linear-gradient(to left, theme('colors.gray.800'), theme('colors.gray.900'));
  }

  & .icon {
    align-self: start;
    object-position: center;
    object-fit: contain;
    width: 3rem;
    height: 3rem;
  }

  & .name {
    display: flex;
    align-items: center;
    height: theme('spacing.8');
    padding: 0 theme('spacing.1');
  }

  & .selectButtons {
    display: flex;
    gap: theme('spacing.1');

    & > button {
      @apply text-gray-600;
      @apply px-1;
      @apply rounded;
    }
  }

  &:hover .selectButtons > button {
    @apply text-gray-400;
    @apply bg-gray-700;
  }
}

.searchMessage {
  text-align: center;
  padding: theme('spacing.8');
  max-width: 20rem;
}

.selectedItems, .searchWrapper {
  background: theme('colors.gray.800');
  border-radius: theme('borderRadius.DEFAULT');
}

.selectedItems {
  display: flex;
  gap: theme('spacing.1');
}

.selectedItem {
  display: flex;
  flex-direction: column;
  @apply rounded px-1 pb-1 pt-0.5;

  &:hover {
    @apply bg-gray-700;
  }

  & > .name {
    padding-left: theme('spacing.1');
    max-width: 7rem;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}

@keyframes selectedItemEnter {
  0% { @apply bg-transparent; }
  50% { @apply bg-gray-700; }
  100% { @apply bg-transparent; }
}
.selectedItemEnter {
  animation: selectedItemEnter 0.8s linear;
}
</style>
