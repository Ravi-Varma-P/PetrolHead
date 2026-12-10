import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";

import Dashboard from "./dashboard";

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
      <section className="hero">
        <div className="hero-hairline" aria-hidden="true" />
        <div className="hero-copy">
          <h1>
            Know what your ride
            <br />
            really costs.
          </h1>
          <p className="hero-subtitle">
            Fuel and service tracking for Indian bike and car owners.
          </p>
        </div>

        <div className="hero-stage">
          <div className="hero-meta-left">
            <span className="meta-kicker">Details</span>
            <div className="ride-badge">
              <svg viewBox="0 0 28 28" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                <circle cx="14" cy="14" r="10.5" />
                <circle cx="14" cy="14" r="3" />
                <path d="M14 3.5V11M4.9 19.2l6.5-3.7M23.1 19.2l-6.5-3.7" />
              </svg>
              <div>
                <strong>{ride.brand}</strong>
                <span>{ride.model}</span>
              </div>
            </div>
            <div className="ride-year" aria-hidden="true">
              {ride.year}
            </div>
          </div>

          <div className="stage">
            <div className="backdrop" aria-hidden="true" />
            <div className="plinth" aria-hidden="true" />
            <img
              className="hero-car is-flipped"
              src={ride.image}
              alt={ride.alt}
            />
            <a className="garage-link" href="#overview" aria-label="Explore demo garage">
              <svg viewBox="0 0 100 100" aria-hidden="true">
                <defs>
                  <path id="badge-top" d="M 18 50 A 32 32 0 0 1 82 50" />
                  <path id="badge-bottom" d="M 82 50 A 32 32 0 0 1 18 50" />
                </defs>
                <circle cx="50" cy="50" r="44" fill="none" stroke="#ececec" strokeWidth="0.9" />
                <text textAnchor="middle" fill="currentColor" fontSize="8.2" letterSpacing="2.1">
                  <textPath href="#badge-top" startOffset="50%">
                    EXPLORE DEMO
                  </textPath>
                  <textPath href="#badge-bottom" startOffset="50%">
                    PETROLHEAD
                  </textPath>
                </text>
                <path d="M39 50h22m-5.5-5.5L61 50l-5.5 5.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          </div>

          <div className="hero-meta-right" aria-hidden="true" />
        </div>

        <div className="hero-horizon" aria-hidden="true" />
      </section>

      <section className="features" id="features">
        <div className="features-inner">
          <div className="features-head">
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

function App() {
  const [route, setRoute] = useState(window.location.hash);
  const [menuOpen, setMenuOpen] = useState(false);
  const inGarage = ["#garage", "#overview", "#compare"].includes(route);
  const account = useRef(null);

  useEffect(() => {
    const navigate = () => {
      setRoute(window.location.hash);
      setMenuOpen(false);
    };
    window.addEventListener("hashchange", navigate);
    return () => window.removeEventListener("hashchange", navigate);
  }, []);

  useLayoutEffect(() => {
    account.current.close();
    if (route === "#features") document.getElementById("features")?.scrollIntoView();
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [route]);

  return (
    <>
      {!inGarage && (
        <header className="site-header">
          <a className="header-icon-btn" href="#overview" aria-label="Open demo garage">
            <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 7h12l1 13H5L6 7Z" />
              <path d="M9 7a3 3 0 0 1 6 0" />
            </svg>
          </a>

          <nav className="header-nav" aria-label="Primary navigation">
            <a href="#home">Home</a>
            <a href="#features">Features</a>
            <a className="brand" href="#home">
              PetrolHead<span>.</span>
            </a>
            <a href="#garage">Garage</a>
            <button
              type="button"
              className="account-link"
              onClick={() => account.current.showModal()}
            >
              Log in
            </button>
          </nav>

          <button
            type="button"
            className="header-menu-btn"
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span />
            <span />
          </button>

          {menuOpen && (
            <div className="mobile-drawer" role="navigation" aria-label="Quick links">
              <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
              <a href="#features" onClick={() => setMenuOpen(false)}>Features</a>
              <a href="#overview" onClick={() => setMenuOpen(false)}>Explore demo &#8599;</a>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  account.current.showModal();
                }}
              >
                Log in
              </button>
            </div>
          )}
        </header>
      )}
      {inGarage ? (
        <Dashboard route={route} openAccount={() => account.current.showModal()} />
      ) : (
        <Home />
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
