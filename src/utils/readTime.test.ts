import { describe, expect, it } from 'vitest'
import { remarkReadingTime } from './readTime'

const makeTree = (text: string) => ({
	type: 'root',
	children: [
		{
			type: 'paragraph',
			children: [{ type: 'text', value: text }]
		}
	]
})

const runPlugin = (text: string) => {
	const file = { data: { astro: { frontmatter: {} as Record<string, unknown> } } }
	remarkReadingTime()(makeTree(text), file)
	return file.data.astro.frontmatter
}

describe('remarkReadingTime', () => {
	it('injects minutesRead into the frontmatter', () => {
		const frontmatter = runPlugin('some words here')
		expect(frontmatter).toHaveProperty('minutesRead')
	})

	it('reports a one minute read for a short text', () => {
		expect(runPlugin('hello world').minutesRead).toBe('1 min read')
	})

	it('scales the reading time with the number of words', () => {
		const words = Array.from({ length: 400 }, () => 'word').join(' ')
		expect(runPlugin(words).minutesRead).toBe('2 min read')
	})
})
