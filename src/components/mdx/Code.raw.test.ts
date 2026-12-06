// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import CodeRaw from './Code.raw.vue'

describe('Code.raw', () => {
	beforeEach(() => {
		vi.useFakeTimers()
	})

	afterEach(() => {
		vi.useRealTimers()
	})

	it('renders the code content in a pre block', () => {
		const wrapper = mount(CodeRaw, { slots: { default: 'const a = 1' } })

		expect(wrapper.find('pre').text()).toBe('const a = 1')
	})

	it('renders a copy button with an accessible label', () => {
		const wrapper = mount(CodeRaw, { slots: { default: 'x' } })

		expect(wrapper.find('button[aria-label="copy-button"]').exists()).toBe(true)
	})

	it('shows the check icon and hides the copy icon after clicking', async () => {
		const wrapper = mount(CodeRaw, { slots: { default: 'x' } })
		const button = wrapper.find('button[aria-label="copy-button"]')

		expect(wrapper.find('.check-span').classes()).toContain('opacity-0')
		expect(button.classes()).not.toContain('opacity-0')

		await button.trigger('click')

		expect(wrapper.find('.check-span').classes()).not.toContain('opacity-0')
		expect(button.classes()).toContain('opacity-0')
	})

	it('resets to the copy state after 2 seconds', async () => {
		const wrapper = mount(CodeRaw, { slots: { default: 'x' } })
		const button = wrapper.find('button[aria-label="copy-button"]')

		await button.trigger('click')
		vi.advanceTimersByTime(1999)
		await wrapper.vm.$nextTick()
		expect(wrapper.find('.check-span').classes()).not.toContain('opacity-0')

		vi.advanceTimersByTime(1)
		await wrapper.vm.$nextTick()
		expect(wrapper.find('.check-span').classes()).toContain('opacity-0')
		expect(button.classes()).not.toContain('opacity-0')
	})
})
