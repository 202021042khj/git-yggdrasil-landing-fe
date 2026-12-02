"use client"; // 모바일 서랍 메뉴 상태(useMobileMenu)

import { DesktopHeaderSection, FooterSection, MobileHeaderSection, type ChromeDictionary } from "@/features/main";
import { useEffect, useState } from "react";
import { useMobileMenu } from "@/hooks/useMobileMenu";
import { type Locale, localePath } from "@/lib/i18n";
import screen from "@/styles/screen.module.css";
import DocBlockView from "./DocBlockView";
import { ISSUES_URL } from "../constants";
import type { DocsDictionary } from "../types";
import styles from "./DocsScreen.module.css";

interface DocsScreenProps {
  lang: Locale;
  dict: DocsDictionary;
  chrome: ChromeDictionary;
}

/**
 * 문서 화면: 상단바(데스크톱 / 모바일) · 목차 + 본문 · 푸터. 본문은 한 벌만 그리고 CSS 로 배치만 바꾼다
 * (홈 · 다운로드와 달리 데스크톱 / 모바일 트리를 통째로 나누지 않으므로 #앵커가 겹치지 않는다).
 */
const DocsScreen = ({ lang, dict, chrome }: DocsScreenProps) => {
  const menu = useMobileMenu();
  const home = localePath(lang);
  const active = useActiveTopic(dict);
  const activeSection = dict.sections.find((section) => section.id === active.section) ?? dict.sections[0];

  return (
    <div className={screen.screen}>
      <div className={styles.desktopHeader}>
        <DesktopHeaderSection lang={lang} chrome={chrome} linkBase={home} />
      </div>
      <div className={styles.mobileHeader}>
        <MobileHeaderSection lang={lang} chrome={chrome} linkBase={home} {...menu} />
      </div>
      <main className={styles.main}>
        <div className={styles.layout}>
          <nav aria-labelledby="docs-toc" className={styles.toc}>
            <p id="docs-toc" className={styles.tocLabel}>{dict.tocLabel}</p>
            <ol className={styles.tocList}>
              {dict.sections.map((section) => (
                <li key={section.id}>
                  <a href={`#${section.id}`} className={styles.tocSection}>{section.title}</a>
                  <ol>
                    {section.topics.map((topic) => (
                      <li key={topic.id}>
                        <a
                          href={`#${topic.id}`}
                          aria-current={active.topic === topic.id ? "location" : undefined}
                          className={styles.tocTopic}
                        >
                          {topic.title}
                        </a>
                      </li>
                    ))}
                  </ol>
                </li>
              ))}
            </ol>
          </nav>
          <article className={styles.article}>
            <h1 className={styles.pageTitle}>{dict.title}</h1>
            {dict.sections.map((section) => (
              <section key={section.id} id={section.id} aria-labelledby={`${section.id}-title`} className={styles.section}>
                <h2 id={`${section.id}-title`} className={styles.sectionTitle}>{section.title}</h2>
                {section.topics.map((topic) => (
                  <section key={topic.id} id={topic.id} aria-labelledby={`${topic.id}-title`} className={styles.topic}>
                    <h3 id={`${topic.id}-title`} className={styles.topicTitle}>{topic.title}</h3>
                    {topic.blocks.map((block, index) => <DocBlockView key={index} block={block} />)}
                  </section>
                ))}
              </section>
            ))}
            <p className={styles.help}>
              {dict.help.text}{" "}
              <a href={ISSUES_URL} target="_blank" rel="noopener noreferrer" className={styles.link}>{dict.help.link}</a>
            </p>
          </article>
          {/* 오른쪽 레일: 지금 읽는 큰 주제의 소주제 (넓은 화면에서만) */}
          <nav aria-label={activeSection.title} className={styles.rail}>
            <p className={styles.railLabel}>{activeSection.title}</p>
            <ul className={styles.railList}>
              {activeSection.topics.map((topic) => (
                <li key={topic.id}>
                  <a
                    href={`#${topic.id}`}
                    aria-current={active.topic === topic.id ? "location" : undefined}
                    className={styles.railItem}
                  >
                    {topic.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </main>
      <FooterSection lang={lang} chrome={chrome} />
    </div>
  );
};

/** 스크롤 위치로 지금 읽는 소주제 · 큰 주제를 고른다 (상단바 아래 기준선을 지난 마지막 소주제) */
const useActiveTopic = (dict: DocsDictionary) => {
  const [active, setActive] = useState<{ section: string; topic: string }>({ section: "", topic: "" });

  useEffect(() => {
    const entries = dict.sections.flatMap((section) =>
      section.topics.map((topic) => ({ section: section.id, topic: topic.id, el: document.getElementById(topic.id) })),
    );
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.25;
      let current = entries[0];
      for (const entry of entries) {
        if (entry.el && entry.el.getBoundingClientRect().top <= line) current = entry;
      }
      if (current) setActive((prev) => (prev.topic === current.topic ? prev : { section: current.section, topic: current.topic }));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [dict]);

  return active;
};

export default DocsScreen;
