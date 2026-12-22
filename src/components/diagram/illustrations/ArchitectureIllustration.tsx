import { illustrations } from "./registry";
import { IllustrationViewer } from "./IllustrationViewer";

export function ArchitectureIllustration({ slug, title }: { slug: string; title: string }) {
  const scene = illustrations[slug];
  if (!scene) return null;
  return (
    <IllustrationViewer title={title} caption={scene.caption}>
      <svg
        role="img"
        aria-label={scene.description}
        viewBox={`0 0 600 ${scene.height}`}
        width="600"
        height={scene.height}
      >
        <title>{title + " 개념도"}</title>
        <desc>{scene.description}</desc>
        {scene.draw()}
      </svg>
    </IllustrationViewer>
  );
}
