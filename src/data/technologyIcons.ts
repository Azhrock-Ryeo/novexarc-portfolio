import { mediaBase } from "../lib/media";
// Devicon logos (MIT licence), the same ones the original NOVEXARC project
// used, plus Photoshop. Copies live in public/images/tech/, so the site does
// not depend on another website to show them. If a local file is ever
// missing, `fallbackSrc` loads the same logo from the Devicon CDN.
// To add a logo: copy its SVG from https://devicon.dev into that folder.
export type TechnologyIcon = {
  src: string;
  fallbackSrc: string;
  lightenOnDark: boolean;
  size: number;
};

function icon(path: string, lightenOnDark = false, size = 16): TechnologyIcon {
  return {
    src: `${mediaBase}images/tech/${path.split("/").pop()}`,
    fallbackSrc: `https://cdn.jsdelivr.net/gh/devicons/devicon/icons/${path}`,
    lightenOnDark,
    size,
  };
}

// Keys match the labels in capabilities.ts. Keep that file as plain content.
export const technologyIcons: Readonly<Record<string, TechnologyIcon | undefined>> = {
  "React": icon("react/react-original.svg"),
  "Next.js": icon("nextjs/nextjs-original.svg"),
  "Vue.js": icon("vuejs/vuejs-original.svg"),
  "Svelte": icon("svelte/svelte-original.svg"),
  "TypeScript": icon("typescript/typescript-original.svg"),
  "Flutter": icon("flutter/flutter-original.svg"),
  "Node.js": icon("nodejs/nodejs-original.svg"),
  "Python": icon("python/python-original.svg"),
  "Java": icon("java/java-original.svg"),
  "PHP": icon("php/php-original.svg"),
  "Laravel": icon("laravel/laravel-original.svg"),
  "Go": icon("go/go-original.svg"),
  "PostgreSQL": icon("postgresql/postgresql-original.svg"),
  "MySQL": icon("mysql/mysql-original.svg"),
  "MongoDB": icon("mongodb/mongodb-original.svg"),
  "Docker": icon("docker/docker-original.svg"),
  "Kubernetes": icon("kubernetes/kubernetes-plain.svg"),
  "Git": icon("git/git-original.svg"),
  "GitHub": icon("github/github-original.svg", true),
  // The Linux SVG is 190 KB, so a small picture of it is used locally.
  "Linux": { ...icon("linux/linux-original.svg"), src: `${mediaBase}images/tech/linux-original.webp` },
  "npm": icon("npm/npm-original-wordmark.svg"),
  "Figma": icon("figma/figma-original.svg"),
  "VS Code": icon("vscode/vscode-original.svg"),
  "Android Studio": icon("androidstudio/androidstudio-original.svg"),
  "Unity": icon("unity/unity-original.svg", true),
  "Godot": icon("godot/godot-original.svg"),
  "Photoshop": icon("photoshop/photoshop-original.svg", false, 17),
};
