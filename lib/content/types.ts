import type { Frontmatter } from "@/lib/schemas/frontmatter";

export { FrontmatterSchema } from "@/lib/schemas/frontmatter";
export type { Frontmatter } from "@/lib/schemas/frontmatter";

export interface ContentItem {
  slug: string;
  frontmatter: Frontmatter;
  content: string;
  readingTime: number;
}

export type CollectionType = "opinion";
