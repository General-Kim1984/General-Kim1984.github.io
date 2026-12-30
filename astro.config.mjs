import { defineConfig } from "astro/config";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
export default defineConfig({
  site: "https://general-kim1984.github.io",
  // Keep layout intact when a cached page outlives its hashed CSS file.
  build: { inlineStylesheets: "always" },
  devToolbar: { enabled: false },
  markdown: { remarkPlugins: [remarkMath], rehypePlugins: [rehypeKatex] },
});
