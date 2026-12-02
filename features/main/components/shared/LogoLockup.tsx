import LogoMark from "./LogoMark";
import { cn } from "@/lib/utils";
import styles from "./LogoLockup.module.css";

interface LogoLockupProps {
  size?: "md" | "sm";
  className?: string;
}

const LogoLockup = ({ size = "md", className }: LogoLockupProps) => (
  <span className={cn(styles.lockup, size === "sm" && styles.sm, className)}>
    <LogoMark size={size === "md" ? 36 : 30} />
    <span className={styles.name}>Yggdrasil</span>
  </span>
);

export default LogoLockup;
