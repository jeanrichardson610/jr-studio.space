import { dockApps, locations } from "#constants";
import React, { useRef, useState, useEffect } from "react";
import { Tooltip } from "react-tooltip";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import useWindowStore from "#store/window";
import useLocationStore from "#store/location";

/**
 * Simple responsive hook (no external file needed)
 */
const useIsSmallScreen = (breakpoint = 768) => {
  const [isSmall, setIsSmall] = useState(false);

  useEffect(() => {
    const check = () => setIsSmall(window.innerWidth < breakpoint);
    check();

    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, [breakpoint]);

  return isSmall;
};

const Dock = () => {
  const { openWindow, closeWindow, windows } = useWindowStore();
  const { setActiveLocation } = useLocationStore();

  const dockRef = useRef(null);
  const isSmallScreen = useIsSmallScreen(768);

  useGSAP(() => {
    const dock = dockRef.current;
    if (!dock) return;

    const getIcons = () => dock.querySelectorAll(".dock-icon");

    const animateIcons = (pointerX) => {
      const { left } = dock.getBoundingClientRect();

      getIcons().forEach((icon) => {
        const { left: iconLeft, width } = icon.getBoundingClientRect();
        const center = iconLeft - left + width / 2;
        const distance = Math.abs(pointerX - center);

        const intensity = Math.exp(-(distance ** 2.5) / 30000);

        gsap.to(icon, {
          scale: 1 + 0.25 * intensity,
          y: -15 * intensity,
          duration: 0.2,
          ease: "power1.out",
          overwrite: "auto",
        });
      });
    };

    const resetIcons = () => {
      gsap.to(getIcons(), {
        scale: 1,
        y: 0,
        duration: 0.3,
        ease: "power1.out",
        overwrite: "auto",
      });
    };

    // Desktop mouse interaction
    const handlePointerMove = (e) => {
      if (e.pointerType !== "mouse") return;

      const { left } = dock.getBoundingClientRect();
      animateIcons(e.clientX - left);
    };

    // Mobile and tablet press interaction
    const handlePointerDown = (e) => {
      if (e.pointerType === "mouse") return;

      const icon = e.target.closest(".dock-icon");

      if (!icon || icon.disabled) return;

      gsap.to(icon, {
        scale: 1.25,
        y: -15,
        duration: 0.15,
        ease: "power1.out",
        overwrite: "auto",
      });
    };

    const handlePointerUp = (e) => {
      if (e.pointerType !== "mouse") {
        resetIcons();
      }
    };

    dock.addEventListener("pointermove", handlePointerMove);
    dock.addEventListener("pointerleave", resetIcons);
    dock.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", resetIcons);
    window.addEventListener("blur", resetIcons);

    return () => {
      dock.removeEventListener("pointermove", handlePointerMove);
      dock.removeEventListener("pointerleave", resetIcons);
      dock.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", resetIcons);
      window.removeEventListener("blur", resetIcons);

      gsap.killTweensOf(getIcons());
    };
  }, []);

  const toggleApp = (app) => {
    if (!app.canOpen) return;

    if (app.action === "trash") {
      openWindow("finder");
      setActiveLocation(locations.trash);
      return;
    }

    if (app.id === "finder") {
      openWindow("finder");
      setActiveLocation(locations.work);
      return;
    }

    if (app.id === "vellum") {
      openWindow("vellum");
      setActiveLocation(locations.vellum);
      return;
    }

    const win = windows[app.id];

    if (!win) {
      console.log(`Window not found for app: ${app.id}`);
      return;
    }

    if (win.isOpen) {
      closeWindow(app.id);
    } else {
      openWindow(app.id);
    }
  };

  /**
   * 🚀 Hide apps responsively using config flag
   * Add: hideOnSmall: true in dockApps for Safari + Trash (or anything else)
   */
  const filteredDockApps = dockApps.filter((app) => {
    if (isSmallScreen && app.hideOnSmall) return false;
    return true;
  });

  return (
    <section id="dock">
      <div
        ref={dockRef}
        className="dock-container"
        style={{ "--dock-count": filteredDockApps.length }}
      >
        {filteredDockApps.map(({ id, name, icon, canOpen, action, link }) => (
          <div key={id} className="relative flex justify-center">
            <button
              type="button"
              className="dock-icon"
              aria-label={name}
              data-app-id={id}
              aria-controls={id === "figma" ? "figma" : undefined}
              aria-expanded={id === "figma" ? windows.figma.isOpen : undefined}
              data-tooltip-id="dock-tooltip"
              data-tooltip-content={name}
              data-tooltip-delay-show={150}
              disabled={!canOpen}
              onClick={() => toggleApp({ id, canOpen, action })}
            >
              <img
                src={`/images/${icon}`}
                alt={name}
                loading="lazy"
                className={canOpen ? "" : "opacity-60"}
              />
            </button>
          </div>
        ))}

        <Tooltip id="dock-tooltip" place="top" className="tooltip" />
      </div>
    </section>
  );
};

export default Dock;
