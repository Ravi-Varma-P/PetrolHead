const GARAGE_STORAGE_KEY = "petrolhead.garage.v1";
const MONTH_FORMAT = new Intl.DateTimeFormat("en-IN", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export const KM_PER_MILE = 1.609344;
export const SERVICE_CATEGORIES = ["Service", "Repairs", "Spare parts"];
export const EMISSIONS_SOURCE = "https://www.epa.gov/greenvehicles/greenhouse-gas-emissions-typical-passenger-vehicle";
const KG_CO2_PER_LITRE = { Petrol: 8.887 / 3.785411784, Diesel: 10.180 / 3.785411784 };

function sampleFill(day, amount, litres, odometer) {
  return {
    date: `2026-12-${day}`,
    kind: "Petrol",
    fuel: true,
    amount,
    litres,
    pricePerLitre: amount / litres,
    odometer,
    fullTank: true,
  };
}

const sampleGarage = [
  {
    id: "bonneville",
    brand: "Triumph",
    model: "Bonneville",
    type: "Bike",
    fuelType: "Petrol",
    image: "bonneville.webp",
    score: 84,
    sampleScore: true,
    entries: [
      sampleFill("08", 1000, 10, 12350),
      { date: "2026-12-05", kind: "Service", amount: 600 },
      sampleFill("02", 800, 8, 12000),
    ],
  },
  {
    id: "mustang",
    brand: "Ford",
    model: "Mustang",
    type: "Car",
    fuelType: "Petrol",
    image: "mustang.webp",
    score: 76,
    sampleScore: true,
    entries: [
      sampleFill("07", 1500, 15, 30270),
      { date: "2026-12-04", kind: "Service", amount: 900 },
      sampleFill("01", 1500, 15, 30000),
    ],
  },
];

export function loadGarage() {
  try {
    const saved = JSON.parse(localStorage.getItem(GARAGE_STORAGE_KEY));
    if (Array.isArray(saved)) return saved;
  } catch {
    // The demo can still run when browser storage is unavailable.
  }
  return sampleGarage;
}

export function saveGarage(vehicles) {
  try {
    localStorage.setItem(GARAGE_STORAGE_KEY, JSON.stringify(vehicles));
  } catch {
    // Keep the current session usable when storage is unavailable or full.
  }
}

export function todayISO() {
  const date = new Date();
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 10);
}

export function vehicleName({ brand, model }) {
  return `${brand} ${model}`;
}

export function monthLabel(month) {
  return MONTH_FORMAT.format(new Date(`${month}-01T00:00:00Z`));
}

function mileageIntervals(entries) {
  // Entries are stored newest first. Keep the original logging order within a day.
  const fills = entries.filter(entry => entry.fuel).reverse().sort((a, b) => a.date.localeCompare(b.date));
  const intervals = [];
  let start = null;
  let previousOdometer = null;
  let litres = 0;
  let complete = true;

  for (const fill of fills) {
    if (start) {
      litres += fill.litres || 0;
      complete &&= fill.litres > 0 && (fill.odometer == null || fill.odometer >= previousOdometer);
      if (fill.fullTank && complete && fill.odometer > start.odometer) {
        intervals.push({ date: fill.date, distance: fill.odometer - start.odometer, litres });
      }
    }
    if (fill.fullTank) {
      start = fill.odometer == null ? null : fill;
      litres = 0;
      complete = true;
    }
    if (fill.odometer != null) previousOdometer = fill.odometer;
  }
  return intervals;
}

export function getVehicleStats(entries, month) {
  const inPeriod = date => !month || date.startsWith(month);
  const stats = {
    fuelCost: 0, serviceCost: 0, otherCost: 0, litres: 0, co2: 0,
    missingVolume: 0, fuelCount: 0, serviceCount: 0, pricedFuelCost: 0,
  };
  for (const entry of entries) {
    if (!inPeriod(entry.date)) continue;
    if (entry.fuel) {
      stats.fuelCount++;
      stats.fuelCost += entry.amount;
      if (entry.litres > 0) {
        stats.litres += entry.litres;
        stats.co2 += entry.litres * KG_CO2_PER_LITRE[entry.kind];
        stats.pricedFuelCost += entry.amount;
      } else {
        stats.missingVolume++;
      }
    } else if (SERVICE_CATEGORIES.includes(entry.kind)) {
      stats.serviceCost += entry.amount;
      stats.serviceCount++;
    } else {
      stats.otherCost += entry.amount;
    }
  }

  const covered = mileageIntervals(entries).filter(({ date }) => inPeriod(date));
  const distance = covered.reduce((sum, interval) => sum + interval.distance, 0);
  const fuel = covered.reduce((sum, interval) => sum + interval.litres, 0);
  return {
    ...stats,
    mileage: fuel ? distance / fuel : null,
    total: stats.fuelCost + stats.serviceCost + stats.otherCost,
    averageFuelPrice: stats.litres ? stats.pricedFuelCost / stats.litres : null,
  };
}
