// @ts-check
import { defineConfig } from "astro/config";
import { unified } from "@astrojs/markdown-remark";

import tailwindcss from "@tailwindcss/vite";
import rehypeShortHeading from "./src/plugins/rehype-short-heading.mjs";
import rehypeLinkAttrs from "./src/plugins/rehype-link-attrs.mjs";
import rehypeBase from "./src/plugins/rehype-base.mjs";
import pagefind from "astro-pagefind";

// The folder the site is served from: the GitHub repo name.
// Use "/" with a custom domain.
const base = "/daod";

// https://astro.build/config
export default defineConfig({
  site: "https://cedmpi.github.io",
  base,
  i18n: {
    locales: ["en", "de"],
    defaultLocale: "en",
  },
  markdown: {
    processor: unified({
      rehypePlugins: [
        rehypeShortHeading,
        rehypeLinkAttrs,
        [rehypeBase, { base }],
      ],
    }),
  },
  integrations: [pagefind()],
  vite: {
    plugins: [tailwindcss()],
  },
});
