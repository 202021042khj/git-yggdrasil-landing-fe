import SectionHead from "@/components/common/SectionHead";
import type { HomeDictionary } from "../../types";
import { cn } from "@/lib/utils";
import section from "@/styles/section.module.css";
import styles from "./ChecklistSection.module.css";

interface ChecklistSectionProps {
  t: HomeDictionary;
  idPrefix?: string;
}

const ChecklistSection = ({ t, idPrefix = "" }: ChecklistSectionProps) => (
  <section
    aria-labelledby={`${idPrefix}checklist-title`}
    className={cn(section.section, section.divided, section.surface)}
  >
    <div className={section.inner}>
      <SectionHead
        headingId={`${idPrefix}checklist-title`}
        {...t.checklistHead}
      />
      <ul className={styles.list}>
        {t.checklist.map((item) => (
          <li
            key={item.title}
            className={styles.item}
          >
            {/* 둥근 확인 표시: 브랜드 들판 원 + 브랜드 체크 */}
            <svg aria-hidden="true" viewBox="0 0 32 32" className={styles.check}>
              <circle cx="16" cy="16" r="16" className={styles.checkBg} />
              <path d="M10 16.5l4 4 8-9" className={styles.checkMark} />
            </svg>
            <div className={styles.copy}>
              <h3 className={styles.title}>{item.title}</h3>
              <p className={styles.description}>{item.description}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default ChecklistSection;
