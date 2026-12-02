import Image from "next/image";
import SectionHead from "@/components/common/SectionHead";
import CtaButton from "@/components/common/CtaButton";
import { DOCS_PATH, FEATURES, mediaSrc, SHOT_HEIGHT, SHOT_WIDTH } from "../../constants";
import type { HomeDictionary } from "../../types";
import { type Locale, localePath } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import section from "@/styles/section.module.css";
import styles from "./FeaturesSection.module.css";

interface FeaturesSectionProps {
  lang: Locale;
  t: HomeDictionary;
  idPrefix?: string;
}

const FeaturesSection = ({ lang, t, idPrefix = "" }: FeaturesSectionProps) => (
  <section
    id={`${idPrefix}features`}
    aria-labelledby={`${idPrefix}features-title`}
    className={cn(section.section, section.divided, section.page)}
  >
    <div className={section.inner}>
      <SectionHead
        headingId={`${idPrefix}features-title`}
        {...t.featuresHead}
      />
      <ol className={styles.list}>
        {FEATURES.map((feature, index) => (
          <li key={feature.id}>
            <div
              className={cn(styles.row, index % 2 === 1 && styles.reversed)}
            >
              {/* 옅은 판 안에 스크린샷을 한 겹 들여 놓는다 */}
              <div className={styles.shot}>
                <Image
                  src={mediaSrc(lang, feature.file)}
                  alt={t.features[feature.id].alt}
                  width={SHOT_WIDTH}
                  height={SHOT_HEIGHT}
                  sizes="(min-width: 1440px) 680px, (min-width: 768px) 52vw, 100vw"
                  className={styles.image}
                />
              </div>
              <div className={styles.body}>
                <h3 className={styles.title}>
                  {t.features[feature.id].title}
                </h3>
                <p className={styles.description}>
                  {t.features[feature.id].description}
                </p>
                <CtaButton
                  variant="secondary"
                  href={`${localePath(lang, DOCS_PATH)}#${feature.docs}`}
                  ariaLabel={`${t.featureMore}: ${t.features[feature.id].title}`}
                >
                  {t.featureMore}
                </CtaButton>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  </section>
);

export default FeaturesSection;
