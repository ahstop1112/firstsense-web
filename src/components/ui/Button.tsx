import Link from "next/link";
import { Icon, type IconName } from "./Icon";
import styles from "./Button.module.scss";

type Variant = "primary" | "dark" | "outline" | "link";

interface Props {
  href: string;
  variant?: Variant;
  icon?: IconName | null;
  external?: boolean;
  className?: string;
  children: React.ReactNode;
}

/** Link styled as a button. Internal hrefs use next/link; tel:/mailto:/http use <a>. */
export function Button({ href, variant = "primary", icon = "arrow-right", external, className, children }: Props) {
  const cls = [styles.button, styles[variant], className].filter(Boolean).join(" ");
  const content = (
    <>
      <span>{children}</span>
      {icon && <Icon name={icon} size={variant === "link" ? 14 : 16} />}
    </>
  );
  if (href.startsWith("/") && !external) {
    return (
      <Link href={href} className={cls}>
        {content}
      </Link>
    );
  }
  return (
    <a href={href} className={cls} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {content}
    </a>
  );
}
