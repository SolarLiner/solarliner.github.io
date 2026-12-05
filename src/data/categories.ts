// List of categories for blog posts
export const CATEGORIES = [
	'Projects',
	'Audio',
	'Graphics',
	'Software Engineering',
	'Other'
] as const

export type Category = (typeof CATEGORIES)[number]
