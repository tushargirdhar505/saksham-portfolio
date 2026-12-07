import type { ComponentPropsWithRef, ElementType, ReactNode } from "react";

/** The three pill styles from the reference (DESIGN.md §7 Shape). */
type Variant = "solid" | "surface" | "outline";

const variants: Record<Variant, string> = {
  solid: "bg-ink text-bg",
  surface: "bg-surface text-ink",
  outline: "border border-ink/20 text-ink backdrop-blur-sm hover:border-ink/50",
};

type PillProps<T extends ElementType> = {
  as?: T;
  variant?: Variant;
  children: ReactNode;
  className?: string;
} & Omit<ComponentPropsWithRef<T>, "as" | "className" | "children">;

export function Pill<T extends ElementType = "span">({
  as,
  variant = "surface",
  className = "",
  children,
  ...rest
}: PillProps<T>) {
  const Tag = (as ?? "span") as ElementType;
  return (
    <Tag
      className={`inline-flex h-10 items-center gap-2 rounded-full px-4 text-[13px] leading-none transition-colors duration-200 ${variants[variant]} ${className}`}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/** Small mono all-caps label. */
export function Label({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`font-mono text-label uppercase text-muted ${className}`}>{children}</span>;
}
