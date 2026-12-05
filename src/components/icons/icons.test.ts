// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'

const all = import.meta.glob('./*.vue', { eager: true })

for (const path in all) {
  makeIconTests(path)
}

function makeIconTests(importPath: string) {
  describe(importPath, async () => {
    const { default: icon } = await import(importPath);
    it('renders an svg icon with default dimensions', () => {
      const wrapper = mount(icon)
      const svg = wrapper.find('svg')

      expect(svg.exists()).toBe(true)
      expect(svg.classes()).toEqual(expect.arrayContaining(['icon', 'icon-tabler']))
      expect(svg.attributes('width')).toBe('24')
      expect(svg.attributes('height')).toBe('24')
    })

    it('applies custom width and height props', () => {
      const wrapper = mount(icon, { props: { width: 16, height: '32' } })
      const svg = wrapper.find('svg')

      expect(svg.attributes('width')).toBe('16')
      expect(svg.attributes('height')).toBe('32')
    })
  });
}
