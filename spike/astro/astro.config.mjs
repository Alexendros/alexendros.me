import { defineConfig } from "astro/config";

/** Build aparte. No entra en el export ni en el deploy de Next. */
export default defineConfig({
  output: "static",
});
