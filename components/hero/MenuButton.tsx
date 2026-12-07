"use client";

import { Plus } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { MenuOverlay } from "@/components/chrome/MenuOverlay";
import { Pill } from "@/components/ui/Pill";

/** Black "+ Menu" pill; opens the full-screen menu, growing out of this button. */
export function MenuButton() {
  const ref = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [origin, setOrigin] = useState({ x: 0, y: 0 });

  const openMenu = () => {
    const r = ref.current!.getBoundingClientRect();
    setOrigin({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
    setOpen(true);
  };
  const close = useCallback(() => setOpen(false), []);
  const returnFocus = useCallback(() => ref.current?.focus({ preventScroll: true }), []);

  return (
    <>
      <Pill
        as="button"
        type="button"
        ref={ref}
        onClick={openMenu}
        aria-haspopup="dialog"
        aria-expanded={open}
        variant="solid"
        className="group pl-1.5 pr-5 hover:opacity-90"
      >
        <span
          className="grid size-7 place-items-center rounded-full bg-bg text-ink transition-transform duration-300 group-hover:rotate-90"
          aria-hidden="true"
        >
          <Plus size={14} strokeWidth={2} />
        </span>
        Menu
      </Pill>
      <MenuOverlay open={open} onClose={close} origin={origin} returnFocus={returnFocus} />
    </>
  );
}
