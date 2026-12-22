import adapter from "@sveltejs/adapter-auto";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";
import { mdsvex } from "mdsvex";
import { sveltekit } from "@sveltejs/kit/vite";
import Icons from "unplugin-icons/vite";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import mcfunction from "#lib/highlighting/mcfunction/mcfunction.js";
import { createHighlighter } from "shiki";
import { callouts } from "@mdsvex/plugin-callouts";
import { external_links } from "@mdsvex/plugin-external-links";
import { anchors } from "@mdsvex/plugin-anchors";
import { theme } from "#lib/highlighting/kanagawa-wave.js";
import { code_blocks } from "@mdsvex/plugin-code-blocks";
import {
  transformerMetaHighlight,
  transformerNotationHighlight,
  transformerNotationFocus,
  transformerMetaWordHighlight,
} from "@shikijs/transformers";

const highlighter = await createHighlighter({
  langs: ["json", "md", "javascript", "svelte", mcfunction as any],
  themes: [theme as any, "vitesse-light"],
});

export default defineConfig({
  plugins: [
    mdsvex({
      extensions: [".svx"],
      templates: { default: import.meta.dirname + "/src/lib/MDLayout.svelte" },
      highlight: (code, { lang, inline, meta }) =>
        inline || !highlighter.getLoadedLanguages().includes(lang)
          ? null
          : highlighter.codeToHtml(code, {
              lang: lang,
              themes: { dark: "kanagawa-wave2", light: "vitesse-light" },
              transformers: [
                transformerMetaHighlight(),
                transformerNotationHighlight(),
                transformerNotationFocus(),
                transformerMetaWordHighlight(),
              ],
              meta: { __raw: meta },
            }),
      heading_ids: true,
      smart_punctuation: false,
      plugins: [callouts(), external_links(), anchors(), code_blocks({ css: false })],
    }),
    sveltekit({
      // Consult https://kit.svelte.dev/docs/integrations#preprocessors
      // for more information about preprocessors
      preprocess: [vitePreprocess()],
      extensions: [".svelte", ".svx"],
      adapter: adapter(),
    }),
    Icons({ compiler: "svelte" }),
    tailwindcss(),
  ],
});
