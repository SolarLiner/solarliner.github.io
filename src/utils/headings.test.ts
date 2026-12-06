import type { MarkdownHeading } from 'astro'
import { describe, expect, it } from 'vitest'
import { buildToc } from './headings'

const heading = (depth: number, text: string): MarkdownHeading => ({
	depth,
	text,
	slug: text.toLowerCase().replace(/\s+/g, '-')
})

describe('buildToc', () => {
	it('returns an empty array when there are no headings', () => {
		expect(buildToc([])).toEqual([])
	})

	it('returns a single root entry for a single heading', () => {
		expect(buildToc([heading(1, 'Intro')])).toEqual([
			{ depth: 1, text: 'Intro', slug: 'intro', subheadings: [] }
		])
	})

	it('maps heading fields to the table of contents shape', () => {
		const [root] = buildToc([heading(2, 'Setup Guide')])
		expect(root).toEqual({
			depth: 2,
			text: 'Setup Guide',
			slug: 'setup-guide',
			subheadings: []
		})
	})

	it('nests a deeper heading under the preceding heading', () => {
		const toc = buildToc([heading(1, 'Intro'), heading(2, 'Details')])

		expect(toc).toHaveLength(1)
		expect(toc[0].text).toBe('Intro')
		expect(toc[0].subheadings.map((h) => h.text)).toEqual(['Details'])
	})

	it('places sibling headings of the same depth side by side', () => {
		const toc = buildToc([heading(1, 'A'), heading(2, 'A1'), heading(2, 'A2')])

		expect(toc).toHaveLength(1)
		expect(toc[0].subheadings.map((h) => h.text)).toEqual(['A1', 'A2'])
	})

	it('creates a new top-level entry when a shallower heading follows a root that has no parent', () => {
		const toc = buildToc([heading(2, 'Deep'), heading(1, 'Top')])

		expect(toc.map((h) => h.text)).toEqual(['Deep', 'Top'])
	})

	it('treats consecutive top-level headings as separate entries', () => {
		const toc = buildToc([heading(1, 'One'), heading(1, 'Two'), heading(1, 'Three')])

		expect(toc.map((h) => h.text)).toEqual(['One', 'Two', 'Three'])
		expect(toc.every((h) => h.subheadings.length === 0)).toBe(true)
	})

	it('nests headings more than one level deep', () => {
		const toc = buildToc([heading(1, 'A'), heading(2, 'B'), heading(3, 'C')])

		expect(toc[0].subheadings).toHaveLength(1)
		expect(toc[0].subheadings[0].text).toBe('B')
		expect(toc[0].subheadings[0].subheadings.map((h) => h.text)).toEqual(['C'])
	})
})
