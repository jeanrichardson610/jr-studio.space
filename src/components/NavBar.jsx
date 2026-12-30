import dayjs from "dayjs";
import { navIcons, navLinks, locations } from "#constants";
import useWindowStore from "#store/window";
import useLocationStore from "#store/location";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { Draggable } from "gsap/Draggable";

const NavBar = () => {
  const { openWindow } = useWindowStore();
  const { setActiveLocation } = useLocationStore();

  const wrapperRef = useRef(null);
  const gifRef = useRef(null);
  const logoPortfolioRef = useRef(null);
  const dateTimeRef = useRef(null);
  const logoPortfolioPlaceholderRef = useRef(null);
  const dateTimePlaceholderRef = useRef(null);
  const themeIconRef = useRef(null);

  const [isDay, setIsDay] = useState(false);

  const overlayRef = useRef(null);

  const toggleTheme = () => {
    const root = document.documentElement;
    // Read the current theme synchronously, including during rapid toggles.
    const newIsDay = root.classList.contains("dark-mode");
    root.classList.toggle("dark-mode", !newIsDay);
    setIsDay(newIsDay);

    const wallpaperUrl = newIsDay
      ? "/images/wall2.jpg"
      : "/images/wall1.jpg";
    const wallpaper = `url('${wallpaperUrl}')`;
    const overlay = overlayRef.current;
    const themeIcon = themeIconRef.current;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Cancel old animation callbacks so they cannot commit a stale wallpaper.
    if (overlay) gsap.killTweensOf(overlay);
    if (themeIcon) {
      gsap.killTweensOf(themeIcon);
      if (reduceMotion) {
        gsap.set(themeIcon, { scale: 1, opacity: 1 });
      } else {
        gsap.fromTo(
          themeIcon,
          { scale: 0, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.3, ease: "power2.out" },
        );
      }
    }

    if (!overlay || reduceMotion) {
      root.style.setProperty("--wallpaper-url", wallpaper);
      if (overlay) gsap.set(overlay, { opacity: 0 });
      return;
    }

    overlay.style.backgroundImage = wallpaper;
    gsap.fromTo(
      overlay,
      { opacity: 0 },
      {
        opacity: 1,
        duration: 0.6,
        ease: "power2.out",
        onComplete: () => {
          root.style.setProperty("--wallpaper-url", wallpaper);
          gsap.to(overlay, { opacity: 0, duration: 0.3 });
        },
      },
    );
  };

  useEffect(() => {
    const overlay = overlayRef.current;
    const themeIcon = themeIconRef.current;

    // Warm both wallpaper assets before the theme button is used.
    const wallpapers = ["/images/gall11.jpeg", "/images/gall12.jpeg"].map((src) => {
      const image = new window.Image();
      image.src = src;
      return image;
    });

    return () => {
      if (overlay) gsap.killTweensOf(overlay);
      if (themeIcon) gsap.killTweensOf(themeIcon);
      // Keep the preload images referenced for the lifetime of the navbar.
      wallpapers.length = 0;
    };
  }, []);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const gif = gifRef.current;
    const logoPortfolio = logoPortfolioRef.current;
    const dateTime = dateTimeRef.current;
    const logoPortfolioPlaceholder = logoPortfolioPlaceholderRef.current;
    const dateTimePlaceholder = dateTimePlaceholderRef.current;

    if (!wrapper || !gif) return;

    gsap.set(gif, { opacity: 0, y: 8 });

    if (logoPortfolioPlaceholder)
      gsap.set(logoPortfolioPlaceholder, { opacity: 0 });

    if (dateTimePlaceholder) gsap.set(dateTimePlaceholder, { opacity: 0 });

    const enter = () =>
      gsap.to(gif, {
        opacity: 1,
        y: 0,
        duration: 0.4,
        ease: "power3.out",
      });

    const leave = () =>
      gsap.to(gif, {
        opacity: 0,
        y: 8,
        duration: 0.3,
        ease: "power3.out",
      });

    wrapper.addEventListener("mouseenter", enter);
    wrapper.addEventListener("mouseleave", leave);

    // Only enable dragging on tablet/desktop
    if (logoPortfolio && logoPortfolioPlaceholder && window.innerWidth >= 640) {
      const snapThreshold = 500;

      Draggable.create(logoPortfolio, {
        type: "x,y",
        bounds: "body",
        cursor: "grab",
        activeCursor: "grabbing",
        zIndexBoost: false,

        onDragStart() {
          gsap.to(logoPortfolioPlaceholder, {
            opacity: 1,
            duration: 0.2,
          });
        },

        onDragEnd() {
          if (
            Math.abs(this.x) < snapThreshold &&
            Math.abs(this.y) < snapThreshold
          ) {
            gsap.to(this.target, {
              x: 0,
              y: 0,
              duration: 0.3,
              ease: "power2.out",
            });
          }

          gsap.to(logoPortfolioPlaceholder, {
            opacity: 0,
            duration: 0.2,
          });
        },
      });
    }

    // Only enable date dragging on tablet/desktop
    if (dateTime && dateTimePlaceholder && window.innerWidth >= 640) {
      const snapThreshold = 500;

      Draggable.create(dateTime, {
        type: "x,y",
        bounds: "body",
        cursor: "grab",
        activeCursor: "grabbing",
        zIndexBoost: false,

        onDragStart() {
          gsap.to(dateTimePlaceholder, {
            opacity: 1,
            duration: 0.2,
          });
        },

        onDragEnd() {
          if (
            Math.abs(this.x) < snapThreshold &&
            Math.abs(this.y) < snapThreshold
          ) {
            gsap.to(this.target, {
              x: 0,
              y: 0,
              duration: 0.3,
              ease: "power2.out",
            });
          }

          gsap.to(dateTimePlaceholder, {
            opacity: 0,
            duration: 0.2,
          });
        },
      });
    }

    return () => {
      wrapper.removeEventListener("mouseenter", enter);
      wrapper.removeEventListener("mouseleave", leave);
    };
  }, []);

  const handleNavLinkClick = (type) => {
    if (!type) return;

    if (type === "finder") {
      setActiveLocation(locations.work);
    }

    if (type === "figma") return openWindow("figma", { projectId: null });
    if (type === "resume") return openWindow("resume", { resumeId: "master" });
    openWindow(type);
  };

  const handleIconClick = ({ type, action }) => {
    if (!type) return;

    if (type === "themeToggle") {
      toggleTheme();
      return;
    }

    openWindow(type);

    if (action === "about") {
      setActiveLocation(locations.about);
    }
  };

  return (
    <>
      {/* A sibling of the navbar, behind all content in the isolated desktop. */}
      <div
        ref={overlayRef}
        aria-hidden="true"
        style={{
          position: "fixed",
          inset: 0,
          pointerEvents: "none",
          zIndex: -1,
          opacity: 0,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      />

      <nav className="navbar">
        {/* Left side */}
        <div className="relative z-10">
          <div className="logo-portfolio-container" ref={logoPortfolioRef}>
            <img src="/images/main_logo.svg" alt="logo" />

            <div className="portfolio-wrapper" ref={wrapperRef}>
              <p className="font-bold portfolio-text whitespace-nowrap">
                Jean's Portfolio
              </p>

              <div className="portfolio-text-container">
                <div className="overlay-gif" ref={gifRef} />
              </div>
            </div>
          </div>

          <div
            className="logo-portfolio-placeholder"
            ref={logoPortfolioPlaceholderRef}
          />

          {/* Nav links */}
          <div className="relative z-50 pointer-events-auto">
            <ul className="nav-links flex pl-4 gap-5">
              {navLinks.map(({ name, id, type }) => (
                <li
                  key={id}
                  onClick={() => handleNavLinkClick(type)}
                  className={`
                    relative z-50
                    touch-manipulation
                    cursor-pointer
                    ${type === "resume" ? "flex" : type === "figma" ? "hidden sm:flex" : "hidden lg:flex"}
                  `}
                >
                  <button type="button" className="whitespace-nowrap hover:underline focus-visible:outline focus-visible:outline-offset-4">{name}</button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right side */}
        <div className="relative z-10 max-sm:ml-8">
          <ul className="nav-icons">
            {navIcons.map(({ id, img, type, action }) => {
              const iconSrc =
                type === "themeToggle"
                  ? isDay
                    ? "/icons/sun.svg"
                    : "/icons/moon.svg"
                  : img;

              const alwaysShowOnMobile = ["themeToggle", "wifi", "music"];

              const hideOnMobile = !alwaysShowOnMobile.includes(type);

              const liClasses = hideOnMobile ? "hidden md:flex" : "flex";

              return (
                <li
                  key={id}
                  onClick={() => handleIconClick({ type, action })}
                  className={`${liClasses} relative z-50 pointer-events-auto touch-manipulation`}
                >
                  <img
                    ref={type === "themeToggle" ? themeIconRef : null}
                    src={iconSrc}
                    className={`icon-hover ${type ? "cursor-pointer" : ""}`}
                    alt={`icon-${id}`}
                  />
                </li>
              );
            })}
          </ul>

          <time ref={dateTimeRef}>{dayjs().format("ddd, MMM D • h:mm A")}</time>

          <div className="datetime-placeholder" ref={dateTimePlaceholderRef} />
        </div>
      </nav>
    </>
  );
};

export default NavBar;
