"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { navigation } from "@/data/site";

type SiteHeaderProps = {
  darkBackground?: boolean;
};

export function SiteHeader({ darkBackground = false }: SiteHeaderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && isOpen) {
        setIsOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const closeMenu = () => setIsOpen(false);

  return (
    <header className={`site-header${darkBackground ? " site-header--dark" : ""}`}>
      <Link href="/#top" aria-label="Riyos Mavak home" onClick={closeMenu}>
        <BrandLogo inverse />
      </Link>

      <button
        ref={menuButtonRef}
        className="menu-button"
        type="button"
        aria-label={isOpen ? "Close navigation" : "Open navigation"}
        aria-expanded={isOpen}
        aria-controls="site-navigation"
        onClick={() => setIsOpen((current) => !current)}
      >
        <span />
        <span />
      </button>

      <nav
        id="site-navigation"
        className={`site-navigation${isOpen ? " site-navigation--open" : ""}`}
        aria-label="Main navigation"
      >
        {navigation.map((item) => (
          <Link key={item.href} href={item.href} onClick={closeMenu}>
            {item.label}
          </Link>
        ))}
        <Link className="navigation-cta" href="/order-request" onClick={closeMenu}>
          Request materials
        </Link>
      </nav>
    </header>
  );
}
