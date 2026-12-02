"use client";

import { useEffect, useState } from "react";

/**
 * 화면이 맨 위에서 조금이라도 내려갔는지. enabled 가 false 면 늘 true (기본 상단바 모양)
 * 홈 상단바가 히어로 위에서는 투명, 스크롤하면 반투명 + 아래 선으로 바뀔 때 쓴다
 */
export const useScrolled = (enabled = true, threshold = 8): boolean => {
  const [scrolled, setScrolled] = useState(!enabled);

  useEffect(() => {
    if (!enabled) return;
    const update = () => setScrolled(window.scrollY > threshold);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [enabled, threshold]);

  return scrolled;
};
