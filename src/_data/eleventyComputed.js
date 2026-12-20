// Gallery entries are data only (no page of their own). Posts live at /blog/<slug>/,
// and drafts are not published at all.
export default {
  permalink: (data) => {
    const path = data.page.inputPath;
    if (path.includes("/gallery/")) return false;
    if (path.includes("/posts/")) return data.draft ? false : `/blog/${data.page.fileSlug}/`;
    return data.permalink;
  },
  layout: (data) => (data.page.inputPath.includes("/posts/") ? "post.njk" : data.layout),
};
