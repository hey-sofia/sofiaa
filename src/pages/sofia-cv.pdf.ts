import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { renderToBuffer } from "@react-pdf/renderer";
import CvDocument from "@components/cv/CvDocument";

/** Rendered to a static PDF at build time, from the same content as the site */
export const GET: APIRoute = async () => {
  const [experience, education, projects] = await Promise.all([
    getCollection("experience"),
    getCollection("education"),
    getCollection("projects"),
  ]);
  const pdf = await renderToBuffer(
    CvDocument({ experience, education, projects }),
  );

  return new Response(new Uint8Array(pdf), {
    headers: { "Content-Type": "application/pdf" },
  });
};
