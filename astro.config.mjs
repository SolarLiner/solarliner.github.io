import { defineConfig } from 'astro/config'
import mdx from '@astrojs/mdx'
import sitemap from '@astrojs/sitemap'
import { unified } from '@astrojs/markdown-remark'
import { remarkReadingTime } from './src/utils/readTime.ts'
import { rehypeGithubAlerts } from 'rehype-github-alerts'

import vue from '@astrojs/vue';

// https://astro.build/config
export default defineConfig({
    site: 'https://solarliner.dev',
    markdown: {
        processor: unified({
            remarkPlugins: [remarkReadingTime, rehypeGithubAlerts],
        }),
        drafts: true,
        shikiConfig: {
            theme: 'material-theme-palenight',
            wrap: true
        }
    },
    integrations: [mdx({
        syntaxHighlight: 'shiki',
        shikiConfig: {
            experimentalThemes: {
                light: 'vitesse-light',
                dark: 'material-theme-palenight'
            },
            wrap: true
        },
        drafts: true
		}), sitemap(), vue({ devtools: true })]
})
