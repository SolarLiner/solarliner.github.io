<script setup lang="ts">
const { width = 24, height = 24 } = defineProps<{
	width?: number | string
	height?: number | string
}>()
</script>

<template>
	<svg
		aria-label="search"
		class="icon icon-tabler h-6 w-6"
		:width="width"
		:height="height"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-linecap="round"
		stroke-linejoin="round"
		stroke-width="1.5"
	>
		<path stroke="none" d="M0 0h24v24H0z"></path>
		<path d="M3 10a7 7 0 1 0 14 0 7 7 0 1 0-14 0M21 21l-6-6"></path>
	</svg>
</template>
