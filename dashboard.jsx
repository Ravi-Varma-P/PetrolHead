import React, { useRef, useState } from "react";

const vehicles = [
  {
    brand: "Triumph",
    model: "Bonneville",
    name: "Triumph Bonneville",
    image: "bonneville.png",
    mileage: 35,
    litres: 18,
    score: 84,
    entries: [
      ["Petrol", 8, 1000],
      ["Service", 5, 600],
      ["Petrol", 2, 800],
    ],
  },
  {
    brand: "Ford",
    model: "Mustang",
    name: "Ford Mustang",
    image: "mustang.png",
    mileage: 18,
    litres: 30,
    score: 76,
    entries: [
      ["Petrol", 7, 1500],
      ["Service", 4, 900],
      ["Petrol", 1, 1500],
    ],
  },
];

const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
});

const icons = {
  Home: "M3 11 12 3l9 8v10h-6v-7H9v7H3Z",
  Garage: "M2 15l2-7h15l3 7v5h-3v-2H5v2H2ZM3 14h18M6 16h2m8 0h2",
  Compare: "M12 3v17m-5 1h10M3 6h18M5 6l-4 9h8Zm14 0-4 9h8Z",
  Profile: "M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM3 21c0-9 18-9 18 0Z",
  Fuel: "M4 20V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v15M3 20h13M7 7h5v4H7ZM15 9h2a2 2 0 0 1 2 2v5a2 2 0 0 0 2 2h0V8l-2-2",
  Service: "M14.7 6.3a4 4 0 0 0-5.4 5.4l-5.6 5.6a1.5 1.5 0 0 0 2.1 2.1l5.6-5.6a4 4 0 0 0 5.4-5.4l-2.3 2.3-2.1-2.1Z",
  Gauge: "M12 14l4-4M4.5 16.5a9 9 0 1 1 15 0",
  Plus: "M12 5v14M5 12h14",
};

function Icon({ name, size = 22 }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={icons[name]} />
    </svg>
  );
}

export default function Dashboard({ route, openAccount }) {
  const [selected, select] = useState(0);
  const [logs, setLogs] = useState(() => vehicles.map((v) => v.entries));
  const [showAllHistory, setShowAllHistory] = useState(false);
  const formDialog = useRef(null);

  const vehicle = vehicles[selected];
  const totals = logs.map((entries) =>
    entries.reduce(
      (sum, [kind, , amount]) => ({ ...sum, [kind]: sum[kind] + amount }),
      { Petrol: 0, Service: 0 }
    )
  );
  const counts = logs.map((entries) =>
    entries.reduce(
      (sum, [kind]) => ({ ...sum, [kind]: sum[kind] + 1 }),
      { Petrol: 0, Service: 0 }
    )
  );
  const totalsHere = totals[selected];
  const countsHere = counts[selected];
  const active =
    route === "#compare" ? "Compare" : route === "#overview" ? "Home" : "Garage";
  const entriesHere = logs[selected];
  const visibleEntries = showAllHistory ? entriesHere : entriesHere.slice(0, 4);

  function addExpense(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const entry = [
      fields.get("kind"),
      Number(fields.get("day")),
      Number(fields.get("amount")),
    ];
    setLogs((previous) =>
      previous.map((list, index) =>
        index === selected
          ? [entry, ...list].sort((a, b) => b[1] - a[1])
          : list
      )
    );
    formDialog.current.close();
    event.currentTarget.reset();
  }

  return (
    <div className={"workspace view-" + active.toLowerCase()}>
      {/* Desktop Top Navigation */}
      <header className="desktop-bar">
        <a className="desk-brand" href="#home" aria-label="PetrolHead landing page">
          <span className="desk-logo-mark">
            <Icon name="Gauge" size={20} />
          </span>
          <strong>PetrolHead</strong>
        </a>

        <nav className="desk-tabs" aria-label="Dashboard sections">
          <a href="#overview" aria-current={active === "Home" ? "page" : undefined}>
            Overview
          </a>
          <a href="#garage" aria-current={active === "Garage" ? "page" : undefined}>
            Garage
          </a>
          <a href="#compare" aria-current={active === "Compare" ? "page" : undefined}>
            Compare
          </a>
        </nav>

        <button
          type="button"
          className="avatar-btn"
          onClick={openAccount}
          aria-label="Profile"
        >
          RV
        </button>
      </header>

      {/* Mobile Top Bar */}
      <header className="appbar">
        <a href="#home" aria-label="PetrolHead landing page">
          &#8592;
        </a>
        <strong>
          {active === "Compare" ? "Compare vehicles" : "PetrolHead"}
        </strong>
        <button type="button" onClick={openAccount} aria-label="Profile">
          <Icon name="Profile" />
        </button>
      </header>

      <main className="app-content">
        <div className="view-stage" key={active}>
          {active === "Garage" && (
          <section className="garage-page">
            <div className="page-head">
              <h1>My garage</h1>
              <button
                type="button"
                className="plus-btn"
                aria-label="Add expense"
                onClick={() => formDialog.current.showModal()}
              >
                <Icon name="Plus" size={20} />
              </button>
            </div>
            <div className="fleet">
              {vehicles.map((v, i) => (
                <a
                  href="#overview"
                  key={v.name}
                  className={i === selected ? "is-selected" : undefined}
                  onClick={() => select(i)}
                >
                  <img src={v.image} alt={v.name} />
                  <div className="fleet-meta">
                    <strong>{v.name}</strong>
                    <div className="fleet-specs">
                      <span className="fuel-pill">
                        <Icon name="Fuel" size={14} /> Petrol
                      </span>
                      <span className="mileage-val">{v.mileage} km/L</span>
                    </div>
                  </div>
                </a>
              ))}
            </div>
          </section>
        )}

        {active === "Home" && (
          <section className="overview-page">
            <div className="overview-head">
              <h1>Garage overview</h1>
              <div className="overview-pills">
                <select
                  id="overview-vehicle-select"
                  name="vehicle"
                  className="pill-select"
                  aria-label="Select vehicle"
                  value={selected}
                  onChange={(e) => select(Number(e.target.value))}
                >
                  {vehicles.map((v, i) => (
                    <option key={v.name} value={i}>
                      {v.name}
                    </option>
                  ))}
                </select>
                <span className="pill-static">December 2026</span>
              </div>
            </div>

            <div className="bento-grid">
              <div className="bento-main">
                <section className="detail">
                  <div className="detail-select-wrap">
                    <select
                      id="mobile-vehicle-select"
                      name="mobileVehicle"
                      aria-label="Choose vehicle"
                      value={selected}
                      onChange={(e) => select(Number(e.target.value))}
                    >
                      {vehicles.map((v, i) => (
                        <option key={v.name} value={i}>
                          {v.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="spotlight-copy">
                    <span className="spotlight-brand">{vehicle.brand}</span>
                    <h2 className="spotlight-model">{vehicle.model}</h2>
                  </div>

                  <img
                    className="detail-img"
                    src={vehicle.image}
                    alt={vehicle.name}
                  />

                  <div className="expense-body">
                    <span className="expense-kicker">Monthly expenses</span>
                    <strong className="expense-total">
                      {rupees.format(totalsHere.Petrol + totalsHere.Service)}
                    </strong>

                    <div className="mobile-lines">
                      <div className="line">
                        <span className="line-label">
                          <Icon name="Fuel" size={19} /> Fuel
                        </span>
                        <b>{rupees.format(totalsHere.Petrol)}</b>
                      </div>
                      <div className="line">
                        <span className="line-label">
                          <Icon name="Service" size={19} /> Service
                        </span>
                        <b>{rupees.format(totalsHere.Service)}</b>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="add"
                      onClick={() => formDialog.current.showModal()}
                    >
                      + Add expense
                    </button>
                  </div>
                </section>

                <div className="split-costs">
                  <div className="cost-tile">
                    <div className="tile-icon">
                      <Icon name="Fuel" size={22} />
                    </div>
                    <div className="tile-main">
                      <small>Fuel</small>
                      <strong>{rupees.format(totalsHere.Petrol)}</strong>
                    </div>
                    <span className="tile-sub">
                      {vehicle.litres} L of petrol
                    </span>
                  </div>
                  <div className="cost-tile">
                    <div className="tile-icon">
                      <Icon name="Service" size={22} />
                    </div>
                    <div className="tile-main">
                      <small>Service</small>
                      <strong>{rupees.format(totalsHere.Service)}</strong>
                    </div>
                    <span className="tile-sub">
                      {countsHere.Service} service{" "}
                      {countsHere.Service === 1 ? "visit" : "visits"}
                    </span>
                  </div>
                </div>
              </div>

              <section className="recent">
                <h2>Recent expenses</h2>
                <div className="recent-list">
                  {visibleEntries.map(([kind, day, amount], i) => (
                    <div className="line" key={`${kind}-${day}-${i}`}>
                      <span className="recent-item">
                        <span className="recent-icon">
                          <Icon
                            name={kind === "Service" ? "Service" : "Fuel"}
                            size={20}
                          />
                        </span>
                        <span>
                          <strong>{kind}</strong>
                          <small>{day} Dec</small>
                        </span>
                      </span>
                      <b className="recent-amt">{rupees.format(amount)}</b>
                    </div>
                  ))}
                </div>
                {entriesHere.length > 3 ? (
                  <button
                    type="button"
                    className="history-toggle"
                    onClick={() => setShowAllHistory((open) => !open)}
                  >
                    {showAllHistory ? "Show fewer" : "View history"}
                  </button>
                ) : (
                  <button
                    type="button"
                    className="history-toggle"
                    onClick={() => formDialog.current.showModal()}
                  >
                    + Log new entry
                  </button>
                )}
              </section>
            </div>

            <div className="overview-garage">
              <div className="overview-garage-head">
                <h2>My garage</h2>
                <a href="#compare">Compare vehicles &#8594;</a>
              </div>
              <div className="mini-fleet">
                {vehicles.map((v, i) => (
                  <button
                    type="button"
                    key={v.name}
                    className={
                      i === selected ? "mini-card is-selected" : "mini-card"
                    }
                    onClick={() => select(i)}
                  >
                    <img src={v.image} alt="" />
                    <div className="mini-info">
                      <strong>{v.name}</strong>
                      <span>{v.mileage} km/L</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}

        {active === "Compare" && (
          <section className="compare-page">
            <div className="page-head compare-desktop-head">
              <h1>Compare vehicles</h1>
            </div>
            <div className="comparison">
              <div className="compare-month">
                <span aria-hidden="true">&#8249;</span>
                <h2>December 2026</h2>
                <span aria-hidden="true">&#8250;</span>
              </div>

              <div className="pair compare-vehicles-row">
                {vehicles.map((v) => (
                  <div className="compare-vehicle" key={v.name}>
                    <img src={v.image} alt={v.name} />
                    <strong>{v.name}</strong>
                    <span className="score-pill">
                      <b>{v.score}</b>/100
                    </span>
                  </div>
                ))}
              </div>

              {[
                ["Mileage", vehicles.map((v) => v.mileage + " km/L")],
                ["Fuel used", vehicles.map((v) => v.litres + " L")],
                ["Fuel cost", totals.map((t) => rupees.format(t.Petrol))],
                ["Service", totals.map((t) => rupees.format(t.Service))],
              ].map(([label, values]) => (
                <div className="metric" key={label}>
                  <small>{label}</small>
                  <div className="pair">
                    {values.map((value, i) => (
                      <b key={i}>{value}</b>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
          )}
        </div>
      </main>

      <nav className="dock" aria-label="Dashboard navigation">
        {[
          ["Home", "#overview"],
          ["Garage", "#garage"],
          ["Compare", "#compare"],
        ].map(([name, href]) => (
          <a
            key={name}
            href={href}
            aria-label={name}
            aria-current={name === active ? "page" : undefined}
          >
            <Icon name={name} />
            <span className="dock-label">
              <span>{name}</span>
            </span>
          </a>
        ))}
        <button type="button" onClick={openAccount} aria-label="Profile">
          <Icon name="Profile" />
        </button>
      </nav>

      <dialog ref={formDialog}>
        <form className="expense-form" onSubmit={addExpense}>
          <h2>Add expense</h2>
          <p>{vehicle.name} · December 2026</p>
          <label htmlFor="expense-kind">
            Type
            <select id="expense-kind" name="kind">
              <option>Petrol</option>
              <option>Service</option>
            </select>
          </label>
          <label htmlFor="expense-day">
            Day in December
            <input
              id="expense-day"
              name="day"
              type="number"
              min="1"
              max="31"
              defaultValue="9"
              required
            />
          </label>
          <label htmlFor="expense-amount">
            Amount (₹)
            <input
              id="expense-amount"
              name="amount"
              type="number"
              min=".01"
              step=".01"
              required
            />
          </label>
          <button className="add">Save expense</button>
          <button
            type="button"
            className="cancel-btn"
            onClick={() => formDialog.current.close()}
          >
            Cancel
          </button>
        </form>
      </dialog>
    </div>
  );
}
