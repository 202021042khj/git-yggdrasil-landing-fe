"use client";

import CtaButton from "@/components/common/CtaButton";
import DemoVideo from "../shared/DemoVideo";
import { DOWNLOAD_PATH, REPO_URL } from "../../constants";
import { useHeroPin } from "../../hooks/useHeroPin";
import { useHeroSpotlight } from "../../hooks/useHeroSpotlight";
import type { HomeDictionary } from "../../types";
import { type Locale, localePath } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import text from "@/styles/text.module.css";
import styles from "./HeroSection.module.css";

interface HeroSectionProps {
  lang: Locale;
  t: HomeDictionary;
  idPrefix?: string;
  /** 데스크톱 트리만: 고정 스크롤(글 사라짐 → 영상 틀 커짐). 실제 고정 여부는 화면 폭 · 포인터 · 움직임 줄이기로 정한다 */
  pinnable?: boolean;
}

/**
 * 히어로 (Figma "v2 · Landing" Section/Hero): 상단바가 위에 겹치고, 연회색 등고선 위에 가운데 큰 제목 · 알약 버튼 두 개 · 시연 영상.
 * pinnable 이고 데스크톱(≥1024px · 마우스 · 움직임 줄이기 아님)이면 무대가 붙은 채 글이 사라지고 아래에 걸쳐 있던 영상 틀이 커진다(hooks/useHeroPin).
 * 등고선 스포트라이트는 같은 SVG 를 한 장 더 --contour-glow 로 칠해 포인터 주변만 보이게 한다 (hooks/useHeroSpotlight).
 */
const HeroSection = ({ lang, t, idPrefix = "", pinnable = false }: HeroSectionProps) => {
  const pinRef = useHeroPin(pinnable);
  const stageRef = useHeroSpotlight<HTMLDivElement>();

  return (
    <section
      ref={pinRef}
      id={`${idPrefix}top`}
      aria-labelledby={`${idPrefix}hero-title`}
      data-pinnable={pinnable || undefined}
      className={styles.hero}
    >
      {/* 고정일 때 상단바 아래까지 덮는 한 화면 높이의 무대(sticky). 아니면 평범한 칸 */}
      <div ref={stageRef} className={styles.stage}>
        {/* 장식 배경: 화면 낭독 · 포인터에서 빠진다 */}
        <div aria-hidden="true" className={styles.contours}>
          <div className={styles.lines} />
          <div className={styles.spot}>
            <div className={cn(styles.lines, styles.glow)} />
          </div>
        </div>
        <div className={styles.inner}>
          <div className={styles.copy}>
            <h1 id={`${idPrefix}hero-title`} className={cn(text.title, styles.title)}>
              {t.hero.title}
            </h1>
            <div className={styles.ctas}>
              <CtaButton href={localePath(lang, DOWNLOAD_PATH)}>{t.chrome.download}</CtaButton>
              <CtaButton variant="secondary" href={REPO_URL}>{t.hero.secondaryCta}</CtaButton>
            </div>
          </div>
          <figure className={styles.window}>
            <DemoVideo lang={lang} copy={t.demoVideo} className={styles.frame} />
          </figure>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
