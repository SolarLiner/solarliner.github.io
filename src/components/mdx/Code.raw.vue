<script lang="ts" setup>
import { cn } from '@/utils/cn'
import { computed, ref } from 'vue'

import CopyIcon from '../icons/CopyIcon.vue'
import CheckIcon from '../icons/CheckIcon.vue'

defineOptions({ inheritAttrs: false })

const copied = ref(false)
const checkClass = computed(() =>
	cn(
		'check-span absolute rounded-md transition-all ease-in text-green-600 dark:text-green-400',
		{ 'opacity-0 pointer-events-none': !copied.value }
	)
)
const buttonClass = computed(() =>
	cn(
		'copy-button absolute rounded-md transition-all ease-in dark:text-gray-600 text-gray-400 hover:text-indigo-500 dark:hover:text-indigo-400 cursor-pointer',
		{ 'opacity-0': copied.value }
	)
)

function click() {
	copied.value = true
	setTimeout(() => {
		copied.value = false
	}, 2000)
}
</script>
<template>
	<div class="relative bg-transparent">
		<p class="absolute top-2 right-2 w-8 h-8 z-10">
			<button aria-label="copy-button" :class="buttonClass" @click.prevent="click">
				<CopyIcon />
			</button>
			<span :class="checkClass">
				<CheckIcon />
			</span>
		</p>
		<pre data-code-component class="relative" v-bind="$attrs"><slot /></pre>
	</div>
</template>
