import type { MarkdownHeading } from "astro";

type TableOfContent = {
	depth: number
	text: string
	slug: string
	subheadings: TableOfContent[]
}

function makeToc(heading: MarkdownHeading): TableOfContent {
  return {
    depth: heading.depth,
    text: heading.text,
    slug: heading.slug,
    subheadings: [],
  }
}

export function buildToc(headings: MarkdownHeading[]) {
  const rootHeading = headings.shift()
  if(!rootHeading) return []

  const root = makeToc(rootHeading)
	const toc: TableOfContent[] = [root]
	const stack: TableOfContent[] = [root]

	for (const heading of headings) {
		if (heading.depth > stack[stack.length - 1].depth) {
			const child = makeToc(heading)
			stack[stack.length - 1].subheadings.push(child)
			stack.push(child)
		} else {
			while (stack.length > 0 && heading.depth <= stack[stack.length - 1].depth) {
				stack.pop()
			}
      if (stack.length === 0) {
        const h = makeToc(heading)
        toc.push(h)
        stack.push(h)
        continue
			}
			const child = makeToc(heading)
			stack[stack.length - 1].subheadings.push(child)
			stack.push(child)
		}
	}

	return toc
}
