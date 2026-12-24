<script lang="ts">
  import IconSearch from "~icons/tabler/search";
  import IconX from "~icons/tabler/x";
  import ResourceCard from "./ResourceCard.svelte";

  type Resource = {
    readonly title: string;
    readonly href: string;
    readonly type: string;
    readonly description?: string;
  };

  type Section = {
    readonly id: string;
    readonly title: string;
    readonly resources: readonly Resource[];
  };

  type Props = {
    sections: readonly Section[];
    colors: Readonly<Record<string, string>>;
  };

  const { sections, colors }: Props = $props();

  /**
   * Topics are inferred from each resource's title, description and type, so
   * new resources get tagged automatically. Add a keyword here if a resource
   * isn't showing up under the topic you'd expect.
   */
  const topics = [
    { id: "commands", label: "Commands", match: /\bcommands?\b|(^|\s)\/\w+|tellraw|summon|suggestions?/i },
    {
      id: "datapacks",
      label: "Datapacks",
      match: /data ?packs?|functions?|advancements?|predicates?|recipes?|tag files?/i,
    },
    { id: "resourcepacks", label: "Resource Packs", match: /resource ?packs?|textures?|assets?|shaders?/i },
    { id: "text", label: "Text & JSON", match: /\bjson\b|text components?|\btext\b|tellraw/i },
    { id: "worldgen", label: "Worldgen & Structures", match: /world ?gen|world generation|structures?/i },
    {
      id: "models",
      label: "Models & Animation",
      match: /models?\b|animat|blockbench|display entit|armor ?stands?|\bpose/i,
    },
    { id: "shaders", label: "Shaders", match: /shaders?/i },
    {
      id: "debugging",
      label: "Debugging & Profiling",
      match: /debug|breakpoints?|profil|benchmark|logg(ing|er)|\btick\b/i,
    },
    { id: "vanilla", label: "Vanilla Files", match: /vanilla|mcmeta/i },
    { id: "updates", label: "Version Changes", match: /versions?\b|snapshots?|differences/i },
    { id: "learning", label: "Tutorials & Guides", match: /tutorials?|guides?|questions|\bwiki\b|youtube/i },
    { id: "help", label: "Get Help", match: /get help|support|help with/i },
    { id: "mods", label: "Mods & Fabric", match: /\bmods?\b|fabric/i },
    { id: "language", label: "Non-English", match: /french|russian/i },
  ] as const;

  type TopicId = (typeof topics)[number]["id"];

  const searchableText = (resource: Resource, section: Section) =>
    [resource.title, resource.description ?? "", resource.type, section.title].join(" ");

  const indexed = $derived(
    sections.map(section => ({
      ...section,
      resources: section.resources.map(resource => {
        const text = searchableText(resource, section);
        return {
          resource,
          topics: new Set<TopicId>(topics.filter(t => t.match.test(text)).map(t => t.id)),
          haystack: text.toLowerCase(),
        };
      }),
    }))
  );

  let query = $state("");
  let activeTopic: TopicId | null = $state(null);

  const terms = $derived(query.toLowerCase().split(/\s+/).filter(Boolean));

  const matchesSearch = (haystack: string) => terms.every(term => haystack.includes(term));

  const filtered = $derived(
    indexed
      .map(section => ({
        ...section,
        resources: section.resources.filter(
          r => (!activeTopic || r.topics.has(activeTopic)) && matchesSearch(r.haystack)
        ),
      }))
      .filter(section => section.resources.length > 0)
  );

  const total = $derived(indexed.reduce((n, s) => n + s.resources.length, 0));
  const shown = $derived(filtered.reduce((n, s) => n + s.resources.length, 0));
  const isFiltering = $derived(activeTopic !== null || terms.length > 0);

  // Counts reflect the current search so people can see where matches are.
  const topicCounts = $derived(
    topics
      .map(topic => ({
        ...topic,
        count: indexed.reduce(
          (n, s) => n + s.resources.filter(r => r.topics.has(topic.id) && matchesSearch(r.haystack)).length,
          0
        ),
      }))
      .filter(topic => topic.count > 0 || topic.id === activeTopic)
  );

  function toggleTopic(id: TopicId) {
    activeTopic = activeTopic === id ? null : id;
  }

  function clearFilters() {
    query = "";
    activeTopic = null;
  }
</script>

<div class="resource-filter not-prose" role="search">
  <label class="resource-filter__search">
    <IconSearch aria-hidden="true" />
    <span class="sr-only">Search resources</span>
    <input
      type="search"
      placeholder="Search resources, e.g. “worldgen” or “debug”"
      autocomplete="off"
      bind:value={query} />
  </label>

  <div class="resource-filter__topics" role="group" aria-label="Filter by topic">
    {#each topicCounts as topic (topic.id)}
      <button
        type="button"
        class="resource-filter__chip"
        aria-pressed={activeTopic === topic.id}
        onclick={() => toggleTopic(topic.id)}>
        {topic.label}
        <span class="resource-filter__count">{topic.count}</span>
      </button>
    {/each}
  </div>

  <div class="resource-filter__status" aria-live="polite">
    {#if isFiltering}
      <span>Showing {shown} of {total} resources</span>
      <button type="button" class="resource-filter__clear" onclick={clearFilters}>
        <IconX aria-hidden="true" />
        Clear filters
      </button>
    {/if}
  </div>
</div>

{#each filtered as section (section.id)}
  <h2 id={section.id}>
    {section.title}<a
      href="#{section.id}"
      title="Copy Link"
      tabindex="-1"
      aria-hidden="true"
      onclick={e => navigator.clipboard.writeText(e.currentTarget.href)}>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        fill="none"
        stroke="currentColor"
        stroke-linecap="round"
        stroke-linejoin="round"
        stroke-width="2"
        class="inline-block">
        <path stroke="none" d="M0 0h24v24H0z" /><path
          d="m9 15 6-6m-4-3 .46-.54a5 5 0 0 1 7.07 7.08L18 13m-5 5-.4.53a5.07 5.07 0 0 1-7.12 0 4.97 4.97 0 0 1 0-7.07L6 11" />
      </svg>
    </a>
  </h2>

  <div class="resource-grid not-prose">
    {#each section.resources as { resource } (resource.href)}
      <ResourceCard {...resource} color={colors[resource.type] ?? "var(--accent)"} />
    {/each}
  </div>
{:else}
  <div class="resource-filter__empty not-prose">
    <p>No resources match your filters.</p>
    <button type="button" class="resource-filter__clear" onclick={clearFilters}>
      <IconX aria-hidden="true" />
      Clear filters
    </button>
  </div>
{/each}
