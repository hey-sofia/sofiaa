import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const markdownIn = (folder: string) =>
  glob({ pattern: "**/*.md", base: `./src/content/${folder}` });

export const collections = {
  education: defineCollection({
    loader: markdownIn("education"),
    schema: z.object({
      institution: z.string(),
      course: z.string(),
      modules: z.array(z.string()),
      grade: z.string(),
      from: z.date(),
      to: z.optional(z.date()),
    }),
  }),
  experience: defineCollection({
    loader: markdownIn("experience"),
    schema: z.object({
      company: z.string(),
      roles: z.array(
        z.object({
          title: z.string(),
          description: z.optional(z.string()),
          tech: z.optional(z.array(z.string())),
          from: z.date(),
          to: z.optional(z.date()),
          /** PDF CV only: overrides for the above, plus bullet-point highlights */
          cv: z.optional(
            z
              .object({
                title: z.string(),
                description: z.string(),
                highlights: z.array(z.string()),
                tech: z.array(z.string()),
              })
              .partial()
              .strict(),
          ),
        }),
      ),
      location: z.string(),
    }),
  }),
  projects: defineCollection({
    loader: markdownIn("projects"),
    schema: z.object({
      title: z.string(),
      order: z.number(),
      description: z.string(),
      tags: z.optional(z.array(z.string())),
      path: z.string(),
      github: z.string(),
      imagePath: z.string(),
      imageAltText: z.string(),
      /** PDF CV only: overrides for the above */
      cv: z.optional(z.object({ description: z.string() }).strict()),
    }),
  }),
};
