// Compatibility for Node.js
// Use the Bun script if you are using Bun

import matter from "@11ty/gray-matter";
import { readFile, writeFile } from "node:fs/promises";
import { stripHtml } from "string-strip-html";
import RemoveMarkdown from "remove-markdown";
import { glob } from "node:fs/promises";
import path from "path";

const start = performance.now();

const posts = [];
const matchingFiles = glob("**/+page.svx", { dot: true, cwd: "./src/routes" });

// read all routes
for await (const file of matchingFiles) {
  const rawContent = await readFile(`./src/routes/${file}`);

  const filePath = path.posix.parse(file.replaceAll(path.sep, path.posix.sep)).dir; // get file path without extension
  console.log("Transforming", filePath);
  const frontmatter = matter(rawContent); // parse markdown front matter

  // add to posts
  const contentNoHtml = stripHtml(frontmatter.content).result;
  const strippedMarkdown = RemoveMarkdown(contentNoHtml)
    .replaceAll(/:::.*/g, "")
    .replaceAll(/:::/g, "") // remove admonitions
    .replaceAll(/[^\S\r\n]{2,}/g, ""); // remove extra spaces

  posts.push({
    title: frontmatter.data.title || "MissingNo.",
    content: strippedMarkdown,
    description: frontmatter.data.description || null,
    url: filePath ? "/" + filePath + "/" : "/",
  });
}

// write to file
console.log("Writing to file...");
await writeFile("./src/routes/search.json/meta.json", JSON.stringify(posts));

console.log(`Done! Completed in ${(performance.now() - start).toFixed(2)}ms`);
