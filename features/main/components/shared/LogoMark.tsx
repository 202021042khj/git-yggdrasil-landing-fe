import { cn } from "@/lib/utils";
import styles from "./LogoMark.module.css";

interface LogoMarkProps {
  /** 가로 px (세로는 비율 90:68 로 맞춘다) */
  size?: number;
  className?: string;
}

/** 면 7개: [모양, 색 클래스]. 윗부리 · 아랫부리는 색을 나눠 부리처럼 보이게 */
const FACETS: [string, keyof typeof styles][] = [
  ["M22 9L38 4L54 12L40 24Z", "f1"],
  ["M8 36L22 9L40 24L32 42Z", "f2"],
  ["M40 24L54 12L58 15V38L38 52L32 42Z", "f3"],
  ["M8 36L32 42L38 52L34 64L26 57L18 64L14 56L4 62Z", "f4"],
  ["M58 15L86 28L58 27Z", "beakUp"],
  ["M58 27L86 28L58 38Z", "beakLow"],
];

/** Yggdrasil 로고: 깎인 면의 까마귀 머리 (Figma "Logo/v2/Raven-A"). 색은 테마에 따라 LogoMark.module.css */
const LogoMark = ({ size = 40, className }: LogoMarkProps) => (
  <svg viewBox="0 0 90 68" width={size} height={Math.round((size * 68) / 90)} aria-hidden="true" className={cn(styles.mark, className)}>
    {FACETS.map(([d, tone]) => (
      <path key={d} d={d} className={styles[tone]} />
    ))}
    <circle cx="48" cy="20" r="3" className={styles.eye} />
  </svg>
);

export default LogoMark;
