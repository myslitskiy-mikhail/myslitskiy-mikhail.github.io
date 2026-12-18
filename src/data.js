export const contact = {
  email: "mislitskiy55@gmail.com",
  linkedin: "https://www.linkedin.com/in/mikhail-myslitskiy",
};

export const clients = [
  { name: "LUKOIL", src: "/logos/Lukoil_logo.svg" },
  { name: "DDS Soft", src: "/logos/DDS_logo.png" },
  { name: "Ripe Capital", src: "/logos/Ripe_logo.svg" },
  { name: "AI Helper", src: "/logos/Ai_helper_logo.svg" },
  { name: "Promap", src: "/logos/Promap_logo.svg" },
];

export const story = [
  {
    lead: "It starts with",
    accent: "curiosity.",
    body: "I’m drawn to the problems behind the interface — understanding how things work, why they matter, and where they can be better. For me, every meaningful design starts with asking the right questions.",
  },
  {
    lead: "A point",
    accent: "of view.",
    body: "Computer Science taught me to look past the screen — at the logic, relationships, and constraints — and turn complexity into clarity.",
  },
  {
    lead: "Made for",
    accent: "people.",
    body: "With product and engineering, I balance what people need, what the business asks, and what the technology allows.",
  },
  {
    lead: "Ideas into",
    accent: "systems.",
    body: "Consistency is more than a visual language. Shared systems turn separate solutions into one experience that scales across platforms.",
  },
];

export const projects = [
  {
    id: "lukoil",
    name: "LUKOIL",
    year: "2025",
    tags: ["B2B", "B2C", "Systems"],
    title: "Enterprise digital ecosystem",
    summary: "Mobile and web products for B2C and B2B, shared design systems, and administrative platforms.",
    layout: "feature",
    tone: "amber",
    cover: "/covers/lukoil.jpg",
    links: [
      { label: "B2B", href: "https://driver.lukoil.ru/" },
      { label: "B2C", href: "https://azs.lukoil.ru/auth" },
    ],
  },
  {
    id: "ripe",
    name: "Ripe Capital",
    year: "2023",
    tags: ["Fintech", "Crypto"],
    title: "Investment platform for music",
    summary: "A digital investment experience between finance, crypto, and music-related products.",
    layout: "tall",
    tone: "gold",
    cover: "/covers/ripe.jpg",
    links: [{ label: "Ripe Capital", href: "https://www.ripe.capital/" }],
  },
  {
    id: "ai",
    name: "AI Helper",
    year: "2024",
    tags: ["AI", "EdTech"],
    title: "AI-powered learning",
    summary: "A service that helps people learn a topic and turn it into a course.",
    layout: "offset",
    tone: "paper",
    cover: "/covers/ai-helper.jpg",
    links: [{ label: "AI Helper", href: "https://www.figma.com/proto/oathP0S70sr3OPUOWJyfkx/GPT?node-id=13-1927&viewport=260%2C433%2C0.22&t=bFvldJMUvmYhQGvr-1&scaling=scale-down-width&content-scaling=fixed&starting-point-node-id=13%3A1927&show-proto-sidebar=1&page-id=10%3A104" }],
  },
  {
    id: "promap",
    name: "Promap",
    year: "2024",
    tags: ["Marketplace"],
    title: "Service marketplace",
    summary: "A marketplace connecting customers with independent service providers.",
    layout: "wide",
    tone: "ink",
    cover: "/covers/promap.jpg",
    links: [{ label: "Promap", href: "https://www.figma.com/proto/PR8zL25aaeVmNdVHIsuq2a/ProMap?node-id=14-143&viewport=753%2C492%2C0.84&t=dIQMLXDHWsaM6VKo-1&scaling=scale-down&content-scaling=fixed&starting-point-node-id=4%3A317&page-id=1%3A72" }],
  },
];

export const services = [
  {
    id: "product",
    index: "01",
    title: "Product",
    accent: "design",
    body: "From the brief to the interface: research, flows, structure, and screens that make a complex product feel simple.",
    note: "UX research · Flows · Prototypes",
  },
  {
    id: "systems",
    index: "02",
    title: "Design",
    accent: "systems",
    body: "Shared components, tokens, and one administrative system in place of three. Consistency that can grow with the product.",
    note: "Libraries · Tokens · Handoff",
  },
  {
    id: "ai",
    index: "03",
    title: "AI",
    accent: "workflows",
    body: "Figma plugins for a team of six: specification drafts, file navigation, and a JSON token export into development.",
    note: "Specs · Routing · Tokens",
  },
];

export const impact = [
  {
    value: "6+",
    label: "Years of practice",
    detail: "Web design, UX/UI, then product design across B2B and B2C.",
  },
  {
    value: "5M+",
    label: "Users cited for LUKOIL products",
    detail: "A figure from the LUKOIL project presentation, not a personal audience.",
  },
  {
    value: "80%",
    label: "Less time preparing specifications",
    detail: "An AI specification generator used inside the design team.",
  },
  {
    value: "3 → 1",
    label: "Administrative systems",
    detail: "Three design systems consolidated into one shared system.",
  },
];

export const toolGroups = [
  {
    title: "Product design",
    items: [
      "Product thinking",
      "UX strategy",
      "User flows",
      "Information architecture",
      "Interaction design",
      "Wireframing",
      "Prototyping",
      "Usability testing",
    ],
  },
  {
    title: "Design systems",
    items: [
      "Design systems",
      "Component libraries",
      "Design tokens",
      "Figma Variables",
      "Responsive design",
      "Cross-platform consistency",
      "Developer handoff",
    ],
  },
  {
    title: "Tools & technology",
    items: ["Figma", "FigJam", "Adobe Photoshop", "Adobe Illustrator", "Jira", "Confluence", "ChatGPT", "Claude"],
  },
  {
    title: "Ways of working",
    items: [
      "Cross-functional collaboration",
      "Requirements analysis",
      "Design-to-development workflows",
      "AI-assisted workflows",
      "Iterative problem-solving",
    ],
  },
];
