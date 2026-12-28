/** Personal details shared between the website and the generated CV. */
export const profile = {
  name: "Sofia Ahmed",
  location: "Manchester, United Kingdom",
  summary:
    "In my day job I work as a Senior Developer at a scale-up SaaS Reg/FinTech, and previous roles saw me developing SaaS and on-prem products for the IIoT, Supply Chain, and PPM sectors.",
  /** Used in place of the summary in the PDF CV */
  cvSummary:
    "Multi-disciplined senior engineer. Track record of delivery across SaaS, on-premise, and desktop/mobile software projects. Lover of data and its application in product development, alongside thoughtful agentic processes that empower engineers to deliver greater value at expanded reach.",
  /** Only shown in the PDF CV */
  cvSkills: [
    {
      area: "Front-end",
      skills: ["TypeScript/JavaScript", "Vue", "Tailwind", "HTML/CSS"],
    },
    {
      area: "Back-end",
      skills: ["Node.js", "C#/.NET", "SQL", "Elasticsearch"],
    },
    {
      area: "Infrastructure",
      skills: ["Azure/Bicep/Pipelines", "Docker", "Linux"],
    },
    {
      area: "Agentic development",
      skills: ["Skills/plugins", "autonomous CI agents", "shared memory"],
    },
  ],
  email: "hello@sofia.bio",
  website: "https://sofia.bio",
  github: "https://github.com/hey-sofia",
  linkedin: "https://www.linkedin.com/in/sofia-codes/",
};

export const cvPath = "/sofia-cv.pdf";
