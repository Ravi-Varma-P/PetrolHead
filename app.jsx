import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";

import Dashboard from "./dashboard";
import "./app.tailwind.css";

const HERO_RIDE = {
  id: "roadster",
  brand: "Shelby",
  model: "Cobra 427",
  year: "1965",
  image: "hero-roadster.png",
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
              <small>Coming soon</small>
              <h2>AI Advisor</h2>
            </div>
            <p>We’re building a way to estimate future running costs and compare keeping your vehicle with switching to a newer model or an EV.</p>
          </div>
        </div>
      </section>
    </main>
  );
}

const GARAGE_ROUTES = ["#garage", "#overview", "#compare", "#profile", "#profile-edit"];
const isGarageRoute = (hash) => GARAGE_ROUTES.includes(hash);
const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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
  const [route, setRoute] = useState(window.location.hash);
  const [transition, setTransition] = useState(null);
  const inGarage = isGarageRoute(route);
  const prevInGarage = useRef(inGarage);
  const prevTransitionDir = useRef(null);
  const account = useRef(null);

  useEffect(() => {
    const navigate = () => {
      const nextRoute = window.location.hash;
      const nextInGarage = isGarageRoute(nextRoute);
      const wasInGarage = prevInGarage.current;
      prevInGarage.current = nextInGarage;

      if (nextInGarage !== wasInGarage && !prefersReducedMotion()) {
        setTransition({
          dir: nextInGarage ? "to-garage" : "to-home",
          phase: "start",
          scrollY: nextInGarage ? window.scrollY : 0,
        });
      } else {
        setTransition(null);
      }

      setRoute(nextRoute);
    };

    window.addEventListener("hashchange", navigate);
    return () => window.removeEventListener("hashchange", navigate);
  }, []);

  useEffect(() => {
    if (!transition || transition.phase !== "start") return;

    let frameTwo = 0;
    const frameOne = requestAnimationFrame(() => {
      frameTwo = requestAnimationFrame(() => {
        setTransition((current) =>
          current && current.phase === "start"
            ? { ...current, phase: "active" }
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
    if (!transition || transition.phase !== "active") return;
    const fallback = setTimeout(() => setTransition(null), 650);
    return () => clearTimeout(fallback);
  }, [transition]);

  useLayoutEffect(() => {
    account.current.close();
    const currentDir = transition?.dir ?? null;
    const finishedToHome = prevTransitionDir.current === "to-home" && currentDir === null;
    const isToGarageUpdate = currentDir === "to-garage" || (prevTransitionDir.current === "to-garage" && currentDir === null);
    prevTransitionDir.current = currentDir;

    if (currentDir === "to-home") return;
    if (isToGarageUpdate && transition?.phase !== "start") return;
    if (!finishedToHome && isToGarageUpdate && transition?.phase === "start") {
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }

    if (route === "#features") document.getElementById("features")?.scrollIntoView();
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [route, transition]);

  const showDashboard = inGarage || transition?.dir === "to-home";
  const showHome = !inGarage || transition?.dir === "to-garage";
  const isAnimatingHome = Boolean(transition);

  let homeLayerClass = "home-layer";
  if (transition?.dir === "to-garage") {
    homeLayerClass += " is-overlay";
    if (transition.phase === "active") homeLayerClass += " is-sliding-out";
  } else if (transition?.dir === "to-home") {
    homeLayerClass += " is-overlay is-offscreen-left";
    if (transition.phase === "active") homeLayerClass += " is-active";
  }

  let dashboardLayerClass = "dashboard-layer";
  if (transition?.dir === "to-garage") {
    dashboardLayerClass += " is-revealing";
    if (transition.phase === "active") dashboardLayerClass += " is-active";
  }

  function finishTransition(event) {
    if (event.target !== event.currentTarget || event.propertyName !== "transform") return;
    setTransition(null);
  }

  return (
    <>
      {showDashboard && (
        <div className={dashboardLayerClass}>
          <Dashboard route={route} openAccount={() => account.current.showModal()} />
        </div>
      )}
      {showHome && (
        <div
          className={homeLayerClass}
          inert={transition?.dir === "to-garage"}
          onTransitionEnd={isAnimatingHome ? finishTransition : undefined}
        >
          <div
            className="home-layer-inner"
            style={
              transition?.dir === "to-garage" && transition.scrollY
                ? { transform: `translateY(-${transition.scrollY}px)` }
                : undefined
            }
          >
            <HomePage />
          </div>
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
    </>
  );
}

createRoot(document.getElementById("root")).render(<App />);
