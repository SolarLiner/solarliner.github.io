import { describe, expect, it } from 'vitest'
import { experimental_AstroContainer as AstroContainer } from 'astro/container'
import FormattedDate from './FormattedDate.astro'

describe('FormattedDate', () => {
	it('renders a machine-readable datetime attribute in ISO format', async () => {
		const container = await AstroContainer.create()
		const date = new Date('2024-03-15T12:00:00.000Z')
		const html = await container.renderToString(FormattedDate, { props: { date } })

		expect(html).toContain('<time')
		expect(html).toContain('datetime="2024-03-15T12:00:00.000Z"')
	})

	it('renders the date in a human-readable en-US format', async () => {
		const container = await AstroContainer.create()
		const date = new Date('2024-03-15T12:00:00.000Z')
		const html = await container.renderToString(FormattedDate, { props: { date } })

		expect(html).toContain('Mar 15, 2024')
	})
})
