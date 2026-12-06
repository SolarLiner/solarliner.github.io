import { describe, expect, it } from 'vitest'
import { sluglify, unsluglify } from './sluglify'

describe('sluglify', () => {
	it('replaces spaces with dashes', () => {
		expect(sluglify('hello world')).toBe('hello-world')
	})

	it('replaces every run of whitespace with a single dash', () => {
		expect(sluglify('a  b\tc\nd')).toBe('a-b-c-d')
	})

	it('leaves text without whitespace unchanged', () => {
		expect(sluglify('hello')).toBe('hello')
	})

	it('returns an empty string unchanged', () => {
		expect(sluglify('')).toBe('')
	})
})

describe('unsluglify', () => {
	it('replaces dashes with spaces', () => {
		expect(unsluglify('hello-world')).toBe('hello world')
	})

	it('replaces all dashes', () => {
		expect(unsluglify('a-b-c')).toBe('a b c')
	})

	it('leaves text without dashes unchanged', () => {
		expect(unsluglify('hello')).toBe('hello')
	})

	it('returns an empty string unchanged', () => {
		expect(unsluglify('')).toBe('')
	})
})
