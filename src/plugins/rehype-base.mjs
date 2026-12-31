import { visit } from "unist-util-visit";

/**
 * Puts the site's `base` in front of links and images in Markdown that start
 * with "/", so they also work when the site is served from a subfolder.
 */
export default function rehypeBase({ base = "/" } = {}) {
  const prefix = base.replace(/\/$/, "");

  return (tree) => {
    if (!prefix) return;

    visit(tree, "element", (node) => {
      for (const name of ["href", "src"]) {
        const value = node.properties?.[name];
        if (typeof value === "string" && /^\/(?!\/)/.test(value)) {
          node.properties[name] = prefix + value;
        }
      }
    });
  };
}
