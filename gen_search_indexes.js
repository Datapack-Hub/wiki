import { file as defineFile, Glob, write, markdown } from "bun";
import matter from "@11ty/gray-matter";
import { stripHtml } from "string-strip-html";
import path from "path";

const posts = [];
const fileGlob = new Glob("**/+page.svx");
const matchingFiles = fileGlob.scan({ cwd: "./src/routes" });

// read all routes
for await (const file of matchingFiles) {
  console.log("Transforming", file);

  const rawContent = await defineFile(`./src/routes/${file}`).text();
  const filePath = path.posix.parse(file.replaceAll(path.sep, path.posix.sep)).dir;
  const frontmatter = matter(rawContent); // parse markdown front matter

  // add to posts
  const contentNoHtml = stripHtml(frontmatter.content).result;
  const strippedMarkdown = markdown
    .render(contentNoHtml, {})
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
await write("./src/routes/search.json/meta.json", JSON.stringify(posts));

console.log(`Done! Finished in ${(Bun.nanoseconds() / 1e6).toFixed(2)} milliseconds.`);
