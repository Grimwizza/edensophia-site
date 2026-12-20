import { eleventyImageTransformPlugin } from "@11ty/eleventy-img";

const published = (items) =>
  items.filter((item) => !item.data.draft).sort((a, b) => b.date - a.date);

export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ "src/styles.css": "styles.css" });
  eleventyConfig.addPassthroughCopy({ "src/script.js": "script.js" });
  eleventyConfig.addPassthroughCopy("CNAME");

  // Resizes every <img> in the built pages (including photos inside posts),
  // so full-size phone uploads never reach visitors.
  eleventyConfig.addPlugin(eleventyImageTransformPlugin, {
    formats: ["webp", "jpeg"],
    widths: [400, 800, 1600],
    urlPath: "/img/",
    htmlOptions: {
      imgAttributes: { loading: "lazy", decoding: "async" },
    },
  });

  eleventyConfig.addCollection("gallery", (api) =>
    published(api.getFilteredByGlob("src/gallery/*.md"))
  );
  eleventyConfig.addCollection("featured", (api) =>
    published(api.getFilteredByGlob("src/gallery/*.md")).filter((p) => p.data.featured)
  );
  eleventyConfig.addCollection("posts", (api) =>
    published(api.getFilteredByGlob("src/posts/*.md"))
  );

  eleventyConfig.addFilter("head", (arr, n) => (arr || []).slice(0, n));
  // Every line break Eden types on her phone becomes its own paragraph.
  eleventyConfig.addFilter("paragraphs", (text) =>
    String(text || "").split(/\n+/).map((t) => t.trim()).filter(Boolean)
  );
  eleventyConfig.addFilter("year", () => new Date().getFullYear());
  eleventyConfig.addFilter("isoDate", (d) => new Date(d).toISOString().slice(0, 10));
  eleventyConfig.addFilter("niceDate", (d) =>
    new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" })
  );

  return {
    dir: { input: "src", output: "_site" },
    markdownTemplateEngine: false,
  };
}
