import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getCollection } from 'astro:content'
import { filterPostsByCategory, getCategories, getPostByTag, getPosts, getTags } from './post'
import type { CollectionEntry } from 'astro:content'
import type { Category } from '@/data/categories'

vi.mock('astro:content', () => ({
	getCollection: vi.fn()
}))

type Post = CollectionEntry<'blog'>

const makePost = (id: string, overrides: Partial<Post['data']> = {}): Post => ({
	id,
	collection: 'blog',
	data: {
		title: id,
		description: '',
		draft: false,
		heroImage: {} as unknown as any,
		pubDate: new Date('2024-01-01'),
		category: 'Other',
		tags: [] as string[],
		...overrides
	}
})

const mockPosts = (posts: Post[]) => {
	vi.mocked(getCollection).mockResolvedValue(posts as never)
}

describe('post utils', () => {
	beforeEach(() => {
		vi.mocked(getCollection).mockReset()
	})

	describe('getCategories', () => {
		it('returns unique categories across all posts', async () => {
			mockPosts([
				makePost('a', { category: 'Other' }),
				makePost('b', { category: 'Software Engineering' }),
				makePost('c', { category: 'Other' })
			])
			expect(await getCategories()).toEqual<Category[]>(['Other', 'Software Engineering'])
		})

		it('returns an empty array when there are no posts', async () => {
			mockPosts([])
			expect(await getCategories()).toEqual([])
		})

		it('queries the blog collection', async () => {
			mockPosts([])
			await getCategories()
			expect(getCollection).toHaveBeenCalledWith('blog')
		})
	})

	describe('getPosts', () => {
		it('excludes draft posts', async () => {
			mockPosts([makePost('published'), makePost('draft', { draft: true })])
			const posts = await getPosts()
			expect(posts.map((p) => p.id)).toEqual(['published'])
		})

		it('sorts posts by publication date, newest first', async () => {
			mockPosts([
				makePost('old', { pubDate: new Date('2020-01-01') }),
				makePost('new', { pubDate: new Date('2024-06-01') }),
				makePost('mid', { pubDate: new Date('2022-03-15') })
			])
			const posts = await getPosts()
			expect(posts.map((p) => p.id)).toEqual(['new', 'mid', 'old'])
		})

		it('limits the number of returned posts when max is given', async () => {
			mockPosts([
				makePost('a', { pubDate: new Date('2024-01-03') }),
				makePost('b', { pubDate: new Date('2024-01-02') }),
				makePost('c', { pubDate: new Date('2024-01-01') })
			])
			const posts = await getPosts(2)
			expect(posts.map((p) => p.id)).toEqual(['a', 'b'])
		})

		it('returns all posts when max is omitted', async () => {
			mockPosts([makePost('a'), makePost('b'), makePost('c')])
			expect(await getPosts()).toHaveLength(3)
		})
	})

	describe('getTags', () => {
		it('returns unique, lowercased tags across all posts', async () => {
			mockPosts([
				makePost('a', { tags: ['Astro', 'CSS'] }),
				makePost('b', { tags: ['astro', 'Vue'] })
			])
			expect(await getTags()).toEqual(['astro', 'css', 'vue'])
		})

		it('includes tags from draft posts', async () => {
			mockPosts([makePost('draft', { draft: true, tags: ['secret'] })])
			expect(await getTags()).toEqual(['secret'])
		})

		it('returns an empty array when no post has tags', async () => {
			mockPosts([makePost('a')])
			expect(await getTags()).toEqual([])
		})
	})

	describe('getPostByTag', () => {
		it('matches tags case-insensitively', async () => {
			mockPosts([makePost('a', { tags: ['Astro'] }), makePost('b', { tags: ['vue'] })])
			const posts = await getPostByTag('ASTRO')
			expect(posts.map((p) => p.id)).toEqual(['a'])
		})

		it('returns only posts that have the tag', async () => {
			mockPosts([
				makePost('a', { tags: ['css', 'astro'] }),
				makePost('b', { tags: ['css'] }),
				makePost('c', { tags: [] })
			])
			const posts = await getPostByTag('css')
			expect(posts.map((p) => p.id)).toEqual(['a', 'b'])
		})

		it('excludes draft posts', async () => {
			mockPosts([makePost('draft', { draft: true, tags: ['astro'] })])
			expect(await getPostByTag('astro')).toEqual([])
		})

		it('returns an empty array when no post matches', async () => {
			mockPosts([makePost('a', { tags: ['css'] })])
			expect(await getPostByTag('vue')).toEqual([])
		})
	})

	describe('filterPostsByCategory', () => {
		it('returns posts in the given category', async () => {
			mockPosts([
				makePost('a', { category: 'Other' }),
				makePost('b', { category: 'Software Engineering' }),
				makePost('c', { category: 'Other' })
			])
			const posts = await filterPostsByCategory('Other')
			expect(posts.map((p) => p.id)).toEqual(['a', 'c'])
		})

		it('excludes draft posts', async () => {
			mockPosts([makePost('draft', { draft: true, category: 'Graphics' })])
			expect(await filterPostsByCategory('Graphics')).toEqual([])
		})
	})
})
