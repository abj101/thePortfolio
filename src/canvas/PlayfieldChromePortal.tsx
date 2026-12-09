import { useLayoutEffect, useRef, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import {
  PLAYFIELD_BACKDROP_ID,
  PLAYFIELD_CHROME_ID,
} from "./playfieldChrome";

function usePlayfieldPortal(
  targetId: string,
  renderOverlay: () => ReactNode,
  deps: React.DependencyList,
) {
  const rootRef = useRef<Root | null>(null);
  const renderRef = useRef(renderOverlay);
  renderRef.current = renderOverlay;

  useLayoutEffect(() => {
    const target = document.getElementById(targetId);
    if (!target) return;

    const host = document.createElement("div");
    host.style.cssText = "position:absolute;inset:0;pointer-events:none;";
    target.appendChild(host);
    const root = createRoot(host);
    rootRef.current = root;
    root.render(renderRef.current());

    return () => {
      root.unmount();
      host.remove();
      rootRef.current = null;
    };
  }, [targetId]);

  useLayoutEffect(() => {
    rootRef.current?.render(renderRef.current());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/**
 * Mounts DOM playfield overlays outside the R3F reconciler (via createRoot).
 * Cannot render DOM with createPortal as a Canvas child — R3F ignores it.
 */
export function usePlayfieldChromePortal(
  renderOverlay: () => ReactNode,
  deps: React.DependencyList,
) {
  usePlayfieldPortal(PLAYFIELD_CHROME_ID, renderOverlay, deps);
}

/** Mounts decorative art behind the canvas (between backdrop and game). */
export function usePlayfieldBackdropPortal(
  renderOverlay: () => ReactNode,
  deps: React.DependencyList,
) {
  usePlayfieldPortal(PLAYFIELD_BACKDROP_ID, renderOverlay, deps);
}
