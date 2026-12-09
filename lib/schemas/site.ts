import { z } from "zod";

const SiteNavItemSchema = z.object({
  label: z.string(),
  href: z.string(),
});

const SiteLegalNavItemSchema = z.object({
  href: z.string(),
});

/**
 * Forma de `siteConfig`. No se valida en runtime para no arrastrar Zod
 * al bundle cliente; sirve de contrato para tests y scripts.
 */
export const SiteConfigSchema = z.object({
  name: z.string(),
  fullName: z.string(),
  title: z.string(),
  description: z.string(),
  url: z.string().url(),
  email: z.string().email(),
  location: z.string(),
  links: z.object({
    dev: z.string().url(),
    github: z.string().url(),
    linkedin: z.string().url(),
    twitter: z.string().url(),
  }),
  nav: z.array(SiteNavItemSchema),
  legalNav: z.array(SiteLegalNavItemSchema),
  contact: z.object({
    email: z.string().email(),
  }),
});

export type SiteConfig = z.infer<typeof SiteConfigSchema>;
