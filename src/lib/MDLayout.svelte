<script module lang="ts">
  export { default as ArticleImage } from "./reusables/ArticleImage.svelte";
  export { default as img } from "./reusables/ArticleImage.svelte";
  export { default as table } from "./reusables/ArticleTable.svelte";
</script>

<script lang="ts">
  import { page } from "$app/state";
  import type { Snippet } from "svelte";
  import Version from "./reusables/Version.svelte";

  type Props = {
    title: string;
    description: string;
    tags?: string;
    version: string;
    children: Snippet;
  };

  const { children, title, description, version }: Props = $props();
</script>

<svelte:head>
  <title>{title ? title + " - " : ""} Datapack Wiki</title>
  <meta name="description" content={description} />
  <meta property="og:title" content="{title ? title + ' - ' : ''} Datapack Wiki" />
  <meta property="og:site_name" content="Datapack Wiki" />
  <meta property="og:url" content="datapack.wiki" />
  <meta property="og:description" content={description} />
  <meta property="og:type" content="article" />
  <meta property="og:url" content="https://datapack.wiki{page.url.pathname}" />
  <meta property="og:locale" content="en_US" />
  <meta property="og:author" content="Datapack Hub" />
  <meta
    name="keywords"
    content="datapacks, datapack wiki, datapack docs, minecraft datapacks, datapack help, datapack creation, dph" />

  <!-- Twitter / X Card -->
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:url" content="https://datapack.wiki{page.url.pathname}" />
</svelte:head>

<main class="md article-shell" class:home-page={page.url.pathname === "/"} id="main_content">
  {#if version}
    <Version {version} />
  {/if}
  {@render children()}
</main>
