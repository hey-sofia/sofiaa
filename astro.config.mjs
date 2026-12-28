import { defineConfig, passthroughImageService } from "astro/config";
import react from "@astrojs/react";

// https://astro.build/config
export default defineConfig({
  integrations: [react()],
  // Keep line breaks between inline elements as spaces, as Prettier expects
  compressHTML: true,
  image: {
    service: passthroughImageService(),
  },
});
