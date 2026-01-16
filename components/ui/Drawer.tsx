"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils/cn";

export interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  title?: string;
  position?: "left" | "right";
  size?: "sm" | "md" | "lg" | "full";
}

function Drawer({
  isOpen,
  onClose,
  children,
  title,
  position = "right",
  size = "md",
}: DrawerProps) {
  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen && drawerRef.current) {
      drawerRef.current.focus();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const sizes = {
    sm: "max-w-xs",
    md: "max-w-md",
    lg: "max-w-lg",
    full: "max-w-full",
  };

  const positions = {
    left: "left-0",
    right: "right-0",
  };

  const slideAnimations = {
    left: "animate-in slide-in-from-left duration-300 ease-out",
    right: "animate-in slide-in-from-right duration-300 ease-out",
  };

  const drawerContent = (
    <div
      className="fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? "drawer-title" : undefined}
    >
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity animate-in fade-in duration-200"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={drawerRef}
        tabIndex={-1}
        className={cn(
          "fixed top-0 h-full w-full bg-white shadow-2xl flex flex-col",
          positions[position],
          sizes[size],
          slideAnimations[position]
        )}
      >
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          {title && (
            <h2 id="drawer-title" className="text-lg font-semibold text-gray-900 tracking-tight">
              {title}
            </h2>
          )}
          <button
            onClick={onClose}
            className={cn(
              "rounded-xl p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-all",
              !title && "ml-auto"
            )}
            aria-label="დახურვა"
          >
            <svg
              className="h-5 w-5"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
            </svg>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );

  if (typeof window === "undefined") return null;

  return createPortal(drawerContent, document.body);
}

export { Drawer };
