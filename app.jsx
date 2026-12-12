import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";

import Dashboard from "./dashboard";
import "./app.tailwind.css";

const HERO_RIDE = {
  id: "roadster",
  brand: "Shelby",
  model: "Cobra 427",
  year: "1965",
  image: "hero-roadster.webp",
  compactImage: "hero-roadster-1600.webp",
  alt: "Blue Shelby Cobra 427 roadster with white racing stripes",
};

function Home() {
  const ride = HERO_RIDE;

  return (
    <main id="home">
      <section className="hero tw:relative tw:overflow-x-clip tw:bg-(--paper) tw:pt-[clamp(32px,4.4vw,58px)]">
        <div className="hero-hairline" aria-hidden="true" />
        <div className="tw:relative tw:z-2 tw:px-5 tw:text-center">
          <h1>
            Know what your ride
            <br />
            really costs.
          </h1>
          <p className="hero-subtitle">
            Fuel and service tracking for Indian bike and car owners.
          </p>
        </div>

        <div className="tw:relative tw:z-2 tw:mx-auto tw:mt-[clamp(46px,6vw,84px)] tw:-mb-16 tw:w-[min(68%,940px)]
          tw:landing-compact:-mb-11 tw:landing-compact:w-[94%]">
          <div className="stage">
            <div className="backdrop" aria-hidden="true" />
            <img
              className="hero-car is-flipped"
              src={ride.image}
              srcSet={`${ride.compactImage} 1600w, ${ride.image} 2720w`}
              sizes="(max-width: 900px) 124vw, min(94vw, 1298px)"
              width={2720}
              height={1530}
              fetchPriority="high"
              decoding="async"
              alt={ride.alt}
            />
            <a className="garage-link" href="#overview" aria-label="Explore demo garage">
              <svg className="garage-link-ring" viewBox="0 0 120 120" aria-hidden="true">
                <circle
                  cx="60"
                  cy="60"
                  r="57"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeDasharray="6.5 4.69"
                  strokeLinecap="round"
                />
              </svg>
              <svg className="garage-link-text" viewBox="0 0 100 100" aria-hidden="true">
                <defs>
                  <path id="badge-top" d="M 18 50 A 32 32 0 0 1 82 50" />
                  <path id="badge-bottom" d="M 82 50 A 32 32 0 0 1 18 50" />
                </defs>
                <text textAnchor="middle" fill="currentColor" fontSize="8.2" letterSpacing="2.1">
                  <textPath href="#badge-top" startOffset="50%">
                    EXPLORE DEMO
                  </textPath>
                  <textPath href="#badge-bottom" startOffset="50%">
                    PETROLHEAD
                  </textPath>
                </text>
              </svg>
              <svg className="garage-link-core" viewBox="0 0 100 100" aria-hidden="true">
                <circle cx="50" cy="50" r="44" fill="none" stroke="#ebe5db" strokeWidth="0.9" />
                <path
                  className="garage-link-arrow"
                  d="M39 50h22m-5.5-5.5L61 50l-5.5 5.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          </div>
        </div>

        <div
          className="tw:relative tw:z-1 tw:h-[108px] tw:bg-(--ink) tw:landing-compact:h-[76px]"
          aria-hidden="true"
        />
      </section>

      <section className="features" id="features">
        <div className="tw:mx-auto tw:max-w-[1140px]">
          <div className="tw:flex tw:items-baseline tw:justify-between tw:gap-4
            tw:landing-mobile:flex-col tw:landing-mobile:items-start">
            <h2>Your garage in numbers</h2>
            <a className="features-cta" href="#overview">
              Open live demo &#8599;
            </a>
          </div>
          <div className="cards">
            <article>
              <small>Expense history</small>
              <strong>₹2,400</strong>
              <p>See fuel and service costs together for each vehicle.</p>
            </article>
            <article>
              <small>Vehicle comparison</small>
              <strong>
                35 <em>km/L</em>
              </strong>
              <p>Compare your bike’s mileage with the other vehicles in your garage.</p>
            </article>
            <article>
              <small>Fuel consumption</small>
              <strong>
                18 <em>litres</em>
              </strong>
              <p>Track how much fuel you log each month.</p>
            </article>
          </div>
          <p className="caption">December sample figures · Triumph Bonneville</p>
          <div className="advisor">
            <div>
              <h2>AI Advisor</h2>
              <a href="#advisor-cost">Explore advisor &#8594;</a>
            </div>
            <p>AI Advisor will help you estimate future running costs and compare keeping, repairing or replacing your vehicle.</p>
          </div>
        </div>
      </section>
    </main>
  );
}

const GARAGE_ROUTES = [
  "#garage", "#overview", "#fuel-logs", "#service-history", "#compare", "#ev-savings",
  "#profile", "#profile-edit", "#advisor-cost", "#advisor-replace",
];
const isGarageRoute = (hash) => GARAGE_ROUTES.includes(hash);

const UPCOMING_TOOLS = {
  "#advisor-cost": "AI Advisor",
  "#advisor-replace": "AI Advisor",
  "#ev-savings": "EV Savings Calculator",
};

function ComingSoonDialog({ tool }) {
  const dialogRef = useRef(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  function returnToOverview() {
    window.location.replace("#overview");
  }

  return (
    <dialog
      ref={dialogRef}
      className="coming-soon"
      aria-labelledby="coming-soon-title"
      aria-describedby="coming-soon-message"
      onCancel={(event) => {
        event.preventDefault();
        returnToOverview();
      }}
    >
      <h2 id="coming-soon-title">Coming Soon</h2>
      <p id="coming-soon-message">{tool} is in development.</p>
      <button type="button" className="action" onClick={returnToOverview}>Back to Overview</button>
    </dialog>
  );
}

function HomePage() {
  return (
    <>
      <header className="site-header">
        <a className="brand" href="#home">
          PetrolHead<span>.</span>
        </a>
      </header>
      <Home />
    </>
  );
}

function App() {
  const [{ route, transition }, setNavigation] = useState(() => ({
    route: window.location.hash,
    transition: null,
  }));
  const inGarage = isGarageRoute(route);
  const isSliding = transition !== null;
  const upcomingTool = UPCOMING_TOOLS[route];
  const homeLayer = useRef(null);
  const dashboardLayer = useRef(null);
  const positionedRoute = useRef(null);
  const landingScrollAfterSlide = useRef(0);
  const account = useRef(null);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const navigate = () => {
      const nextRoute = window.location.hash;
      const documentScroll = window.scrollY;
      const overlayScroll = homeLayer.current?.scrollTop ?? 0;
      const animate = !motion.matches;

      setNavigation((current) => {
        if (current.route === nextRoute) return current;
        const wasInGarage = isGarageRoute(current.route);
        const nextInGarage = isGarageRoute(nextRoute);
        if (!animate) return { route: nextRoute, transition: null };
        if (wasInGarage === nextInGarage) return { ...current, route: nextRoute };
        if (current.transition && !current.transition.started) {
          return { route: nextRoute, transition: null };
        }

        const landingScroll = current.transition
          ? overlayScroll
          : wasInGarage ? 0 : documentScroll;

        return {
          route: nextRoute,
          transition: {
            // An in-flight reversal retargets the same overlay from its painted position.
            fromGarage: current.transition?.fromGarage ?? wasInGarage,
            started: current.transition?.started ?? false,
            dashboardRoute: wasInGarage ? current.route : nextRoute,
            landingRoute: current.transition?.landingRoute ?? (wasInGarage ? nextRoute : current.route),
            landingScroll,
          },
        };
      });
    };

    const stopMotion = (event) => {
      if (event.matches) {
        setNavigation((current) => current.transition ? { ...current, transition: null } : current);
      }
    };
    window.addEventListener("hashchange", navigate);
    motion.addEventListener("change", stopMotion);
    return () => {
      window.removeEventListener("hashchange", navigate);
      motion.removeEventListener("change", stopMotion);
    };
  }, []);

  useEffect(() => {
    if (!transition || transition.started) return;

    let frameTwo = 0;
    const frameOne = requestAnimationFrame(() => {
      frameTwo = requestAnimationFrame(() => {
        setNavigation((current) =>
          current.transition === transition
            ? { ...current, transition: { ...transition, started: true } }
            : current
        );
      });
    });

    return () => {
      cancelAnimationFrame(frameOne);
      cancelAnimationFrame(frameTwo);
    };
  }, [transition]);

  useEffect(() => {
    if (!transition?.started) return;
    const fallback = setTimeout(() => {
      setNavigation((current) =>
        current.transition === transition ? { ...current, transition: null } : current
      );
    }, 650);
    return () => clearTimeout(fallback);
  }, [transition]);

  const landingScroll = transition?.landingScroll ?? 0;
  const reversingToOriginalLanding = transition?.fromGarage === false && route === transition.landingRoute;
  useLayoutEffect(() => {
    const routeChanged = positionedRoute.current !== route;
    positionedRoute.current = route;
    if (routeChanged) {
      account.current.close();
      dashboardLayer.current?.querySelectorAll("dialog[open]").forEach((dialog) => dialog.close());
    }

    if (inGarage) {
      if (isSliding) homeLayer.current.scrollTop = landingScroll;
      if (routeChanged) window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }

    const home = homeLayer.current;
    const features = route === "#features" ? home.querySelector("#features") : null;
    if (isSliding) {
      // Position a deep link inside the overlay before it becomes visible.
      home.scrollTop = features && !reversingToOriginalLanding
        ? features.getBoundingClientRect().top - home.getBoundingClientRect().top + home.scrollTop
        : landingScroll;
      landingScrollAfterSlide.current = home.scrollTop;
      return;
    }

    if (routeChanged && features) features.scrollIntoView({ behavior: "instant" });
    else window.scrollTo({ top: routeChanged ? 0 : landingScrollAfterSlide.current, behavior: "instant" });
    landingScrollAfterSlide.current = 0;
  }, [route, inGarage, isSliding, landingScroll, reversingToOriginalLanding]);

  const homeIsOffscreen = transition && (transition.started ? inGarage : transition.fromGarage);
  const homeLayerClass = "home-layer" + (isSliding ? " is-overlay" : "") +
    (homeIsOffscreen ? " is-offscreen-left" : "");

  function finishTransition(event) {
    if (!transition?.started || event.target !== event.currentTarget || event.propertyName !== "transform") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const reachedDestination = inGarage ? bounds.right <= 1 : Math.abs(bounds.left) <= 1;
    if (reachedDestination) {
      setNavigation((current) =>
        current.transition === transition ? { ...current, transition: null } : current
      );
    }
  }

  return (
    <>
      {(inGarage || isSliding) && (
        <div className="dashboard-layer" ref={dashboardLayer} inert={!inGarage}>
          <Dashboard route={inGarage ? route : transition.dashboardRoute} />
        </div>
      )}
      {(!inGarage || isSliding) && (
        <div
          className={homeLayerClass}
          ref={homeLayer}
          inert={isSliding}
          onTransitionEnd={finishTransition}
        >
          <HomePage />
        </div>
      )}
      <dialog id="account" ref={account} aria-labelledby="account-title">
        <form method="dialog">
          <button aria-label="Close">×</button>
        </form>
        <small>Coming soon</small>
        <h2 id="account-title">Your personal garage</h2>
        <p>Accounts are coming in a future release. Explore a sample garage today.</p>
        <a className="action" onClick={() => account.current.close()} href="#overview">
          Open demo garage &#8594;
        </a>
      </dialog>
      {upcomingTool && <ComingSoonDialog tool={upcomingTool} />}
    </>
  );
}

createRoot(document.getElementById("root")).render(<App />);
