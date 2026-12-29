import { defineConfig } from "astro/config";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
export default defineConfig({
  site: "https://general-kim1984.github.io",
  devToolbar: { enabled: false },
  markdown: { remarkPlugins: [remarkMath], rehypePlugins: [rehypeKatex] },
});
