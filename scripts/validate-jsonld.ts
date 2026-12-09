#!/usr/bin/env node
/**
 * Valida JSON-LD en los HTML generados por la build.
 * - Falla si un bloque no parsea como JSON.
 * - Exige `@context` de schema.org, `@type` y los campos mínimos del tipo.
 * Exit 0 si todo OK, exit 1 si hay errores.
 */
import fs from "node:fs";
import path from "node:path";

const OUT_DIR = path.join(process.cwd(), "out");

const REQUIRED_FIELDS: Record<string, string[]> = {
  Article: ["headline", "datePublished", "author"],
  BreadcrumbList: ["itemListElement"],
  CollectionPage: ["hasPart", "mainEntity"],
  FAQPage: ["mainEntity"],
  ItemList: ["itemListElement"],
  Person: ["name"],
  WebSite: ["name", "url"],
};

function findHtmlFiles(dir: string): string[] {
  const files: string[] = [];
  const stack: string[] = [dir];
  while (stack.length > 0) {
    const current = stack.pop();
    if (!current) continue;
    const entries = fs.readdirSync(current, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(current, entry.name);
      if (entry.isDirectory()) {
        stack.push(fullPath);
      } else if (entry.name.endsWith(".html") || entry.name.endsWith(".htm")) {
        files.push(fullPath);
      }
    }
  }
  return files;
}

interface Block {
  id: string;
  json?: unknown;
  parseError?: string;
}

function extractJsonLd(html: string): Block[] {
  const results: Block[] = [];
  const scriptRegex = /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g;
  let match;
  while ((match = scriptRegex.exec(html)) !== null) {
    const tag = match[0].slice(0, match[0].indexOf(">") + 1);
    const id = /\bid="([^"]*)"/.exec(tag)?.[1] ?? "sin-id";
    const jsonStr = match[1] ?? "";
    try {
      results.push({ id, json: JSON.parse(jsonStr) });
    } catch (error) {
      results.push({ id, parseError: error instanceof Error ? error.message : "JSON inválido" });
    }
  }
  return results;
}

function asObject(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function validateBlock({ id, json, parseError }: Block): string[] {
  if (parseError) return [`${id}: JSON mal formado (${parseError})`];

  const obj = asObject(json);
  if (!obj) return [`${id}: JSON inválido (no es objeto)`];

  const errors: string[] = [];
  const context = obj["@context"];
  if (typeof context !== "string" || !context.includes("schema.org")) {
    errors.push(`${id}: @context ausente o distinto de schema.org`);
  }

  const type = obj["@type"];
  if (typeof type !== "string" || !type) {
    errors.push(`${id}: falta @type`);
    return errors;
  }

  for (const field of REQUIRED_FIELDS[type] ?? []) {
    const value = obj[field];
    const emptyArray = Array.isArray(value) && value.length === 0;
    if (value === undefined || value === null || value === "" || emptyArray) {
      errors.push(`${id}: ${type} sin "${field}"`);
    }
  }

  return errors;
}

const htmlFiles = findHtmlFiles(OUT_DIR);

if (htmlFiles.length === 0) {
  console.error("❌ No se encontraron archivos HTML en out/");
  process.exit(1);
}

let totalBlocks = 0;
let totalErrors = 0;

for (const file of htmlFiles) {
  const rel = path.relative(OUT_DIR, file);
  const html = fs.readFileSync(file, "utf-8");
  const blocks = extractJsonLd(html);

  if (blocks.length === 0) continue;

  const errors = blocks.flatMap(validateBlock);
  totalBlocks += blocks.length;
  totalErrors += errors.length;

  if (errors.length > 0) {
    console.error(`❌ ${rel}: ${errors.join(", ")}`);
  } else {
    console.log(`  ✅ ${rel}: ${blocks.length} bloque(s) OK`);
  }
}

console.log(
  `\n${totalBlocks} bloques JSON-LD, ${totalErrors} error(es) en ${htmlFiles.length} página(s)`,
);

if (totalErrors > 0) {
  process.exit(1);
}
