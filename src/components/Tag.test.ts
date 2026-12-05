import { describe, expect, it } from 'vitest'
import { experimental_AstroContainer as AstroContainer } from 'astro/container'
import Tag from './Tag.astro'

describe('Tag', () => {
	it('links to the lowercased tag page', async () => {
		const container = await AstroContainer.create()
		const html = await container.renderToString(Tag, { props: { tag: 'Vue' } })

		expect(html).toContain('href="/tags/vue"')
		expect(html).toContain('aria-label="Vue"')
		expect(html).toContain('Vue')
	})
})
