import { describe, expect, it } from 'vitest'
import { cn } from './cn'

describe('cn', () => {
	it('joins class names', () => {
		expect(cn('a', 'b')).toBe('a b')
	})

	it('ignores falsy values', () => {
		expect(cn('a', false, null, undefined, '', 'b')).toBe('a b')
	})

	it('supports conditional object syntax', () => {
		expect(cn('base', { active: true, hidden: false })).toBe('base active')
	})

	it('supports arrays of class names', () => {
		expect(cn(['a', ['b', 'c']])).toBe('a b c')
	})

	it('returns an empty string when no classes are given', () => {
		expect(cn()).toBe('')
	})

	it('resolves conflicting tailwind classes, keeping the last one', () => {
		expect(cn('p-2', 'p-4')).toBe('p-4')
		expect(cn('text-red-500', 'text-blue-500')).toBe('text-blue-500')
	})
})
