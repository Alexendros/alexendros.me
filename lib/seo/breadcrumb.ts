import { siteConfig } from "@/lib/site";

interface BreadcrumbItem {
  name: string;
  href: string;
}

export function buildBreadcrumbJsonLd(items: BreadcrumbItem[]) {
  const allItems = [{ name: "Inicio", href: siteConfig.url }, ...items];

  const current = allItems[allItems.length - 1];

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "@id": `${current?.href ?? siteConfig.url}#breadcrumb`,
    itemListElement: allItems.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@id": item.href,
        name: item.name,
      },
    })),
  };
}
