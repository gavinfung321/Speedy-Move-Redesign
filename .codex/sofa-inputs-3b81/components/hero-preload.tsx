// Match the CSS background URLs exactly so the browser reuses the preload.
const heroImages = {
  home: "https://speedy-move.com/wp-content/uploads/junk-removal-hero-page-1536x1024.webp",
  furniture: "/wp-content/uploads/sofa-removal-scaled.webp",
  junk: "https://speedy-move.com/wp-content/uploads/junk-removal-service-in-hong-kong-1536x1024.webp",
};

export function HeroPreload({ image }: { image: keyof typeof heroImages }) {
  return <link rel="preload" as="image" href={heroImages[image]} fetchPriority="high" />;
}
