import effects from "./SiteHeaderEffects.module.css";
import { useLayoutEffect, useRef } from "react";
import { Link, NavLink } from "react-router-dom";
import { site } from "../../data/site";
import { MotionButton } from "../MotionButton";
import { useHomeMotion } from "../../hooks/useHomeMotion";

export function SiteHeader() {
  const headerRef = useRef<HTMLElement>(null);
  const { motionEnabled, toggleMotion } = useHomeMotion();

  // Measure the real header height, including wrapping/zoom, rather than guessing.
  useLayoutEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const updateHeight = () => {
      document.documentElement.style.setProperty("--site-header-height", `${header.getBoundingClientRect().height}px`);
    };
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(header);
    return () => {
      observer.disconnect();
      document.documentElement.style.removeProperty("--site-header-height");
    };
  }, []);

  // The bar has no colour of its own: each page's opening picture runs up behind it.
  return (
    <header ref={headerRef} className={effects.header}>
      {/* Full-width navigation. Keep the content Container for the other sections. */}
      <div className="flex min-h-[112px] w-full flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8 md:grid md:min-h-[88px] md:grid-cols-[1fr_auto_1fr] md:px-[6.1%] md:py-0">
        <Link
          to="/"
          aria-label="NOVEXARC home"
          className="justify-self-start text-base font-bold tracking-tight text-white md:text-lg"
        >
          {site.name}
        </Link>

        {/* On phones the links occupy a second row. No hidden menu or extra state. */}
        <nav
          aria-label="Main navigation"
          className="order-last flex w-full flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm leading-5 md:order-none md:w-auto md:gap-x-8"
        >
          {site.navigation.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                isActive
                  ? `${effects.navLink} text-white`
                  : `${effects.navLink} text-muted hover:text-white`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* The only pause/play control on the site, next to the contact action. */}
        <div className="ml-auto flex items-center gap-3 justify-self-end md:ml-0 md:gap-4">
          <MotionButton enabled={motionEnabled} onToggle={toggleMotion} />
          <Link
            to="/#contact"
            className={`${effects.contact} inline-flex min-h-11 items-center justify-center rounded-md bg-[#7b2cbf] px-4 py-2 text-sm font-bold text-white hover:bg-[#8d3ad1] md:min-h-12 md:px-7`}
          >
            Contact us
          </Link>
        </div>
      </div>
    </header>
  );
}
