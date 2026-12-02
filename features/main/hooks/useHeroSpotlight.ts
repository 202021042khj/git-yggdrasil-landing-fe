"use client";

import { useEffect, useRef } from "react";
import { HERO_SPOTLIGHT, REDUCED_MOTION_QUERY } from "../constants";

/**
 * 히어로 등고선 스포트라이트. 포인터 위치를 rAF 로 살짝 늦게(lerp) 따라가며 --mx/--my 를 갱신하고,
 * 포인터가 히어로 안에 있는 동안만 data-spot 을 붙인다(CSS 가 opacity 를 200ms 로 바꾼다).
 * 터치 기기 · 움직임 줄이기에서는 아무것도 하지 않는다. 서버 렌더 결과는 그대로(효과는 마운트 뒤에만).
 */
export const useHeroSpotlight = <T extends HTMLElement>() => {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const touch = window.matchMedia(HERO_SPOTLIGHT.touchQuery);
    const reduce = window.matchMedia(REDUCED_MOTION_QUERY);

    let frame = 0;
    let target = { x: 0, y: 0 };
    let current = { x: 0, y: 0 };
    let started = false;

    const paint = () => {
      current = {
        x: current.x + (target.x - current.x) * HERO_SPOTLIGHT.lerp,
        y: current.y + (target.y - current.y) * HERO_SPOTLIGHT.lerp,
      };
      el.style.setProperty("--mx", `${current.x.toFixed(1)}px`);
      el.style.setProperty("--my", `${current.y.toFixed(1)}px`);
      const settled = Math.abs(target.x - current.x) < 0.5 && Math.abs(target.y - current.y) < 0.5;
      frame = settled ? 0 : requestAnimationFrame(paint);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch" || touch.matches || reduce.matches) return;
      const rect = el.getBoundingClientRect();
      target = { x: event.clientX - rect.left, y: event.clientY - rect.top };
      // 처음 들어올 때는 그 자리에서 시작(구석에서 미끄러져 오지 않게)
      if (!started) {
        current = target;
        started = true;
      }
      el.setAttribute("data-spot", "");
      if (!frame) frame = requestAnimationFrame(paint);
    };

    const onLeave = () => {
      el.removeAttribute("data-spot");
      started = false;
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(frame);
      el.removeAttribute("data-spot");
    };
  }, []);

  return ref;
};
