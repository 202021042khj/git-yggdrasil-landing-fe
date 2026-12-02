"use client";

import { useEffect, useRef } from "react";

/**
 * 고정 스크롤(히어로) 뼈대. active 인 동안 감싼 칸의 위쪽 끝이 화면 위를 지나간 거리(px)를
 * 한 프레임에 한 번만 읽어 onRead 에 넘긴다(스크롤 · 크기 변경 모두 rAF 로 모은다). 끝나면 onReset.
 * onRead · onReset 은 바뀌지 않는 함수(모듈 수준)로 넘긴다.
 */
export const useScrollPin = <T extends HTMLElement>(
  active: boolean,
  onRead: (wrapper: T, scrolled: number) => void,
  onReset?: (wrapper: T) => void,
) => {
  const wrapperRef = useRef<T>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper || !active) return;
    let frame = 0;
    const read = () => {
      frame = 0;
      onRead(wrapper, -wrapper.getBoundingClientRect().top);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
      onReset?.(wrapper);
    };
  }, [active, onRead, onReset]);

  return wrapperRef;
};
