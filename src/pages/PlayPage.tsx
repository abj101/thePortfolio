import { useEffect, useLayoutEffect } from "react";
import { useNavigate } from "react-router-dom";
import { HUB_INDEX, StackProvider, useStackStore } from "../stack";

export function PlayPage() {
  const navigate = useNavigate();
  const currentIndex = useStackStore((s) => s.currentIndex);

  useLayoutEffect(() => {
    useStackStore.setState({
      currentIndex: 0,
      phase: "LOADING",
      memoryVisible: false,
      sceneJumpKey: 0,
      pendingJumpIndex: null,
    });
  }, []);

  useEffect(() => {
    if (currentIndex === HUB_INDEX) {
      navigate("/portfolio", { replace: true });
    }
  }, [currentIndex, navigate]);

  return <StackProvider />;
}
