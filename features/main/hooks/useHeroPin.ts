"use client";

import { HERO_PIN } from "../constants";
import { useMediaQuery } from "./useMediaQuery";
import { useScrollPin } from "./useScrollPin";

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/** 스크롤 거리 → CSS 변수. --hero-text 는 linear, --hero-reveal 은 smoothstep */
const applyHeroProgress = (wrapper: HTMLElement, scrolled: number) => {
  const { textEnd, revealStart, revealEnd } = HERO_PIN;
  const text = clamp01(scrolled / textEnd);
  const reveal = clamp01((scrolled - revealStart) / (revealEnd - revealStart));
  wrapper.style.setProperty("--hero-text", text.toFixed(4));
  wrapper.style.setProperty("--hero-reveal", (reveal * reveal * (3 - 2 * reveal)).toFixed(4));
  // 글이 다 사라지면 버튼이 눌리지 않게 숨긴다
  wrapper.toggleAttribute("data-text-gone", text >= 1);
};

const clearHeroProgress = (wrapper: HTMLElement) => {
  wrapper.style.removeProperty("--hero-text");
  wrapper.style.removeProperty("--hero-reveal");
  wrapper.removeAttribute("data-text-gone");
};

/**
 * 히어로 고정 스크롤. 무대 배치(sticky · 높이)는 CSS 가 HERO_PIN.query 와 같은 미디어 쿼리로 처음부터 그리므로
 * 서버 렌더와 첫 그림이 같다(레이아웃 이동 없음). 이 훅은 그 조건이 맞는 동안 스크롤 진행값만 CSS 변수로 넘긴다.
 */
export const useHeroPin = (pinnable: boolean) => {
  const matches = useMediaQuery(HERO_PIN.query);
  return useScrollPin<HTMLElement>(pinnable && matches, applyHeroProgress, clearHeroProgress);
};
