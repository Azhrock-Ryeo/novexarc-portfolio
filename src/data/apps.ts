import type { PortfolioImage } from "./homePortfolioMedia";

/** The mobile apps on the Orbit page. Once the content manager holds them, its list replaces this one. */
export type MobileApp = {
  slug: string;
  title: string;
  tagline: string;
  summary: string;
  highlights: string[];
  platform: string;
  /** Download or store address. Leave "" and no button is shown. */
  link: string;
  featured: boolean;
  /** Up to three plain phone screenshots: left, middle, right. The site draws the phones. */
  screens: PortfolioImage[];
};

export const apps: MobileApp[] = [
  {
    slug: "squrail",
    title: "Squrail",
    tagline: "Small ideas. Infinite worlds.",
    summary: "The front end of a streaming app for AI-generated films and series, built natively in Kotlin and Jetpack Compose. It covers browsing, playback, a shorts feed, subscriptions, and creator submissions across phone and tablet layouts.",
    highlights: ["Kotlin & Jetpack Compose", "Phone & tablet layouts", "Creator submissions"],
    platform: "Android",
    link: "",
    featured: true,
    screens: [
      { src: "images/work/squrail/home.webp", alt: "Squrail home screen with a featured film and a Continue Watching row.", width: 600, height: 1333 },
      { src: "images/work/squrail/series.webp", alt: "Squrail series page for Echoes of Tomorrow with a resume button and seasons.", width: 600, height: 1333 },
      { src: "images/work/squrail/film.webp", alt: "Squrail film page for The Ember Line with a play button and related titles.", width: 600, height: 1333 },
    ],
  },
  {
    slug: "nomosfit",
    title: "NoMoSFit",
    tagline: "Plan the routine. Keep the progress.",
    summary: "A workout app for building routines, or starting from a ready-made template, and keeping track of the training week. Workout history stays even when a routine is deleted, and new versions reach the phone on their own.",
    highlights: ["Routines & templates", "Workout history", "Automatic updates"],
    platform: "Android",
    link: "",
    featured: true,
    // Temporary screenshots; more to come.
    screens: [
      { src: "images/work/nomosfit/start.webp", alt: "NoMoSFit opening screen with its green logo of a leaf shape and two dumbbells.", width: 600, height: 1343 },
      { src: "images/work/nomosfit/home.webp", alt: "NoMoSFit home screen with a weekly tracker, a Create workout button, and Push Day and Pull Day templates.", width: 600, height: 1343 },
    ],
  },
];
