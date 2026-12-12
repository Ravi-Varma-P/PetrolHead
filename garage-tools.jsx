import React, { useState } from "react";
import { vehicleName } from "./garage-data";

export const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
});

export const quantity = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });

export function VehicleOptions({ vehicles }) {
  return vehicles.map(vehicle => (
    <option key={vehicle.id} value={vehicle.id}>{vehicleName(vehicle)}</option>
  ));
}

export function NumberField({ label, value, onChange, min = 0, placeholder }) {
  return (
    <label>
      {label}
      <input type="number" min={min} step="any" placeholder={placeholder}
        value={value} onChange={event => onChange(event.target.value)} />
    </label>
  );
}

function validNumber(value, min = 0) {
  return String(value).trim() !== "" && Number.isFinite(Number(value)) && Number(value) >= min;
}

export function Advisor({ route, vehicle, vehicles, select }) {
  const [months, setMonths] = useState(12);
  const forecast = route === "#advisor-cost";
  return (
    <section className="ph-advisor">
      <a className="tool-back" href="#overview">‹ Garage overview</a>
      <div className="page-head tool-head"><h1>AI Advisor</h1></div>
      <nav className="advisor-options" aria-label="Advisor tools">
        <a href="#advisor-cost" aria-current={forecast ? "page" : undefined}>Future cost prediction</a>
        <a href="#advisor-replace" aria-current={!forecast ? "page" : undefined}>Keep, repair or replace</a>
      </nav>
      <div className="advisor-panel">
        <h2>{forecast ? "Future cost prediction" : "Keep, repair or replace"}</h2>
        <div className="advisor-fields">
          <label>Vehicle
            <select value={vehicle.id} onChange={event => select(event.target.value)}>
              <VehicleOptions vehicles={vehicles} />
            </select>
          </label>
          <label>Planning period
            <select value={months} onChange={event => setMonths(Number(event.target.value))}>
              {[3, 6, 12, 24, 36].map(count => <option key={count} value={count}>{count} months</option>)}
            </select>
          </label>
        </div>
        <CostEstimate key={vehicle.id} vehicle={vehicle} months={months} forecast={forecast} />
      </div>
    </section>
  );
}

function CostEstimate({ vehicle, months, forecast }) {
  const [repairNeeded, setRepairNeeded] = useState(false);
  const [repairCost, setRepairCost] = useState("");
  const [switchCost, setSwitchCost] = useState("");
  const [monthlyCost, setMonthlyCost] = useState("");
  const loggedMonths = new Set(vehicle.entries.map(entry => entry.date.slice(0, 7))).size;
  if (!loggedMonths) {
    return <p>Log fuel or vehicle expenses to estimate future costs.</p>;
  }
  const monthly = vehicle.entries.reduce((sum, entry) => sum + entry.amount, 0) / loggedMonths;
  const baseCost = monthly * months;
  const keepLabel = repairNeeded ? "Repair" : "Keep";
  const keep = !repairNeeded || validNumber(repairCost) ? baseCost + (repairNeeded ? Number(repairCost) : 0) : null;
  const replace = validNumber(switchCost, -Infinity) && validNumber(monthlyCost)
    ? Number(switchCost) + Number(monthlyCost) * months
    : null;

  return (
    <>
      <p>Average logged spend is <b>{rupees.format(monthly)} per month</b> across {loggedMonths} {loggedMonths === 1 ? "month" : "months"} with entries.</p>
      {!forecast && (
        <>
          <label className="tool-check">
            <input type="checkbox" checked={repairNeeded} onChange={event => setRepairNeeded(event.target.checked)} />
            My vehicle needs a repair
          </label>
          <div className="advisor-fields">
            {repairNeeded && <NumberField label="One-time repair cost (₹)" value={repairCost} onChange={setRepairCost} />}
            <NumberField label="Replacement price minus resale (₹)" value={switchCost} onChange={setSwitchCost} min={null} />
            <NumberField label="Replacement running costs per month (₹)" value={monthlyCost} onChange={setMonthlyCost} />
          </div>
        </>
      )}
      <div className="advisor-result" aria-live="polite">
        {forecast ? (
          <><span>Estimated running costs over {months} months</span><strong>{rupees.format(baseCost)}</strong></>
        ) : (
          <>
            <div className="tool-results">
              <div><span>{keepLabel} over {months} months</span><strong>{keep == null ? "—" : rupees.format(keep)}</strong></div>
              <div><span>Replace over {months} months</span><strong>{replace == null ? "—" : rupees.format(replace)}</strong></div>
            </div>
            <p>{keep == null || replace == null ? "Enter your costs to see the lower-cost option."
              : Math.abs(keep - replace) < 0.005 ? "Both options cost the same at these estimates."
              : `${keep < replace ? keepLabel : "Replace"} is the lower-cost option by ${rupees.format(Math.abs(keep - replace))}.`}</p>
          </>
        )}
      </div>
      <small>{forecast
        ? "This local estimate assumes your recorded spending continues. Each month with entries counts as one month."
        : "This local estimate compares cash outlay. It assumes your current running costs continue after a repair and excludes financing and end-of-period resale values."}</small>
    </>
  );
}

export function EvSavings({ vehicles, vehicle, select, stats }) {
  return (
    <section className="ph-advisor">
      <a className="tool-back" href="#overview">‹ Garage overview</a>
      <div className="page-head tool-head"><h1>EV savings</h1></div>
      <div className="advisor-panel">
        <div className="advisor-fields">
          <label>Current vehicle
            <select value={vehicle.id} onChange={event => select(event.target.value)}>
              <VehicleOptions vehicles={vehicles} />
            </select>
          </label>
        </div>
        <EvEstimate key={vehicle.id} stats={stats} />
      </div>
    </section>
  );
}

function EvEstimate({ stats }) {
  const [distance, setDistance] = useState("");
  const [mileage, setMileage] = useState(stats.mileage?.toFixed(2) ?? "");
  const [fuelPrice, setFuelPrice] = useState(stats.averageFuelPrice?.toFixed(2) ?? "");
  const [electricity, setElectricity] = useState("");
  const [evUse, setEvUse] = useState("");
  const [upfront, setUpfront] = useState("");
  const ready = [distance, mileage, fuelPrice, evUse].every(value => validNumber(value) && Number(value) > 0)
    && validNumber(electricity);
  const fuelCost = distance / mileage * fuelPrice;
  const evCost = distance * evUse / 100 * electricity;
  const savings = fuelCost - evCost;
  const hasUpfront = validNumber(upfront, -Infinity);
  const payback = Number(upfront) / savings;

  return (
    <>
      <div className="advisor-fields">
        <NumberField label="Annual distance (km)" value={distance} onChange={setDistance} placeholder="10,000" />
        <NumberField label="Current mileage (km/L)" value={mileage} onChange={setMileage} placeholder="20" />
        <NumberField label="Fuel price (₹/L)" value={fuelPrice} onChange={setFuelPrice} placeholder="100" />
        <NumberField label="EV energy use (kWh/100 km)" value={evUse} onChange={setEvUse} placeholder="15" />
        <NumberField label="Electricity price (₹/kWh)" value={electricity} onChange={setElectricity} placeholder="8" />
        <NumberField label="EV price minus resale (₹, optional)" value={upfront} onChange={setUpfront} min={null} />
      </div>
      <div className="advisor-result" aria-live="polite">
        {ready && Number.isFinite(fuelCost) && Number.isFinite(evCost) ? (
          <>
            <div className="tool-results">
              <div><span>Annual fuel cost</span><strong>{rupees.format(fuelCost)}</strong></div>
              <div><span>Annual charging cost</span><strong>{rupees.format(evCost)}</strong></div>
            </div>
            <p><b>{rupees.format(Math.abs(savings))}</b> {savings < 0 ? "more per year for EV energy" : "in annual energy savings"}</p>
            {hasUpfront && (Number(upfront) <= 0
              ? <p>No additional upfront cost.</p>
              : <p>{savings > 0 ? `Estimated payback from energy savings is ${quantity.format(payback)} ${payback === 1 ? "year" : "years"}.` : "Energy savings do not cover the upfront cost at these inputs."}</p>)}
          </>
        ) : <p>Enter your distance, fuel and charging assumptions to estimate annual costs.</p>}
      </div>
      <small>Where available, mileage and fuel price start from your logs. Estimates use energy costs, your entered resale value and a constant annual distance.</small>
    </>
  );
}
