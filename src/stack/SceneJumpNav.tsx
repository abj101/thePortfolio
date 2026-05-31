import { MEMORY_CONFIGS } from "./MEMORY_CONFIGS";
import { NextControl } from "./NextControl";
import { useStackStore } from "./store";

type SceneJumpNavProps = {
  onComplete: () => void;
};

/** Dev-style scene picker — 1–7 beside the next arrow, same chrome look. */
export function SceneJumpNav({ onComplete }: SceneJumpNavProps) {
  const currentIndex = useStackStore((s) => s.currentIndex);
  const skipTo = useStackStore((s) => s.skipTo);
  const phase = useStackStore((s) => s.phase);
  const hidden = phase === "TRANSITIONING";

  return (
    <div
      className={`stack-chrome-actions${hidden ? " stack-chrome-actions--hidden" : ""}`}
    >
      <NextControl onComplete={onComplete} />
      <div className="stack-scene-jump" role="group" aria-label="Jump to scene">
        {MEMORY_CONFIGS.map((_, index) => (
          <button
            key={MEMORY_CONFIGS[index].id}
            type="button"
            className={`stack-chrome-btn stack-scene-jump-btn${currentIndex === index ? " is-active" : ""}`}
            onClick={() => skipTo(index)}
            aria-label={`Scene ${index + 1}`}
            aria-current={currentIndex === index ? "true" : undefined}
          >
            {index + 1}
          </button>
        ))}
      </div>
    </div>
  );
}
