// Content comes from the supplied Figma export. These are the team's
// capabilities, not dependencies that this portfolio needs to install.
// Stable IDs keep layout and accessibility labels independent of the titles.
export type Capability = {
  id: string;
  title: string;
  description: string;
  tools: readonly string[];
};

export const capabilities: readonly Capability[] = [
  {
    id: "web-product",
    title: "Web & Product",
    description: "Websites, dashboards, customer portals, and product interfaces that feel fast and easy to use.",
    tools: ["React", "Next.js", "Vue.js", "Svelte", "TypeScript", "Flutter"],
  },
  {
    id: "backend-apis",
    title: "Backend & APIs",
    description: "The systems behind your product: business logic, integrations, authentication, and reliable services.",
    tools: ["Node.js", "Python", "Java", "PHP", "Laravel", "Go"],
  },
  {
    id: "data-databases",
    title: "Data & Databases",
    description: "Structured, searchable, and dependable data foundations for day-to-day operations and growth.",
    tools: ["PostgreSQL", "MySQL", "MongoDB"],
  },
  {
    id: "cloud-delivery",
    title: "Cloud & Delivery",
    description: "Deployment, version control, infrastructure, and workflows that help products launch and stay maintainable.",
    tools: ["Docker", "Kubernetes", "Git", "GitHub", "Linux", "npm"],
  },
  {
    id: "design-prototyping",
    title: "Design & Prototyping",
    description: "Interface design and rapid prototyping so ideas are clear before and during development.",
    tools: ["Figma", "VS Code", "Android Studio", "Unity", "Godot", "Photoshop"],
  },
];
