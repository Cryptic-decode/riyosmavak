"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { navigation } from "@/data/site";

export function SiteHeader() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const closeMenu = () => setIsOpen(false);

  return (
    <header className="site-header">
      <Link href="#top" aria-label="Riyos Mavak home" onClick={closeMenu}>
        <BrandLogo inverse />
      </Link>

      <button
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
        <Link className="navigation-cta" href="#enquiry" onClick={closeMenu}>
          Request a quote
        </Link>
      </nav>
    </header>
  );
}
