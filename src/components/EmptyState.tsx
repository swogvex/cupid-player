import type { ReactNode } from "react";
import { Sprite } from "./Sprite";

type EmptyStateProps = {
  title: string;
  text?: string;
  children?: ReactNode;
};

/** Friendly placeholder for empty lists and errors: the theme motif, a title, a hint and actions. */
export function EmptyState({ title, text, children }: EmptyStateProps) {
  return (
    <div className="view__empty" role="status">
      <span className="view__empty-art" aria-hidden="true">
        <Sprite name="deco-heart" />
      </span>
      <p className="view__empty-title">{title}</p>
      {text && <p>{text}</p>}
      {children}
    </div>
  );
}
