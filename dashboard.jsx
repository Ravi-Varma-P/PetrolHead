import React, { useRef, useState } from "react";

const vehicles = [
  {
    brand: "Triumph",
    model: "Bonneville",
    name: "Triumph Bonneville",
    image: "bonneville.webp",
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
    image: "mustang.webp",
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
  Coins: "M3 7c0 1.66 3.13 3 7 3s7-1.34 7-3-3.13-3-7-3-7 1.34-7 3Zm0 4c0 1.66 3.13 3 7 3s7-1.34 7-3m-14 4c0 1.66 3.13 3 7 3 1.4 0 2.7-.18 3.8-.48M13 13.5c0 1.38 1.79 2.5 4 2.5s4-1.12 4-2.5-1.79-2.5-4-2.5-4 1.12-4 2.5Zm0 3.5c0 1.38 1.79 2.5 4 2.5s4-1.12 4-2.5",
  Pin: "M12 21s-6-5.68-6-11a6 6 0 1 1 12 0c0 5.32-6 11-6 11Zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  ChevronRight: "M9 6l6 6-6 6",
  ChevronLeft: "M15 18l-6-6 6-6",
  Camera: "M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2ZM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
  Bell: "M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9Zm-4.27 13a2 2 0 0 1-3.46 0",
  Calendar: "M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z",
  ChevronDown: "M6 9l6 6 6-6",
  ChevronUp: "M18 15l-6-6-6 6",
  Close: "M18 6 6 18M6 6l12 12",
  Notes: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Zm0 0v6h6M8 13h8M8 17h5",
};

const EXPENSE_CATEGORIES = [
  "Service",
  "Insurance",
  "Repairs",
  "Accessories",
  "Parking & Tolls",
  "Wash & Detailing",
  "Other",
];

const DEFAULT_EXPENSE_DATE = "2026-12-11";

function createInitialExpenseForm(vehicleIndex = 0) {
  return {
    vehicleIndex,
    tab: "fuel",
    date: DEFAULT_EXPENSE_DATE,
    amount: "",
    litres: "",
    pricePerLitre: "",
    calcOrder: [],
    calculatedField: null,
    trackMileageOpen: true,
    odometer: "",
    fullTank: true,
    category: "Service",
    expenseAmount: "",
    moreDetailsOpen: false,
    notes: "",
  };
}

function formatShortDate(isoDate) {
  if (!isoDate) return "11 Dec 2026";
  const [year, month, day] = isoDate.split("-").map(Number);
  if (!year || !month || !day) return isoDate;
  const dateObj = new Date(Date.UTC(year, month - 1, day));
  return dateObj.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function formatDayMonth(isoDate) {
  if (!isoDate) return "11 Dec";
  const [year, month, day] = isoDate.split("-").map(Number);
  if (!year || !month || !day) return "11 Dec";
  const dateObj = new Date(Date.UTC(year, month - 1, day));
  return dateObj.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

function formatCalcValue(num) {
  return String(Math.round(num * 100) / 100);
}

const PREFERENCE_CONFIG = [
  {
    key: "currency",
    label: "Currency",
    icon: "Coins",
    options: ["INR (₹)", "USD ($)", "EUR (€)"],
  },
  {
    key: "distance",
    label: "Distance",
    icon: "Pin",
    options: ["Kilometres", "Miles"],
  },
  {
    key: "economy",
    label: "Fuel economy",
    icon: "Fuel",
    options: ["km/L", "L/100km", "mpg"],
  },
];

function getInitials(firstName, lastName) {
  const first = firstName.trim()[0] || "";
  const last = lastName.trim()[0] || "";
  return (first + last).toUpperCase() || "PH";
}

function ProfileAvatar({ firstName, lastName, photo, className }) {
  const initials = getInitials(firstName, lastName);
  const fullName = `${firstName} ${lastName}`.trim() || "PetrolHead user";

  return (
    <span className={className}>
      {photo ? (
        <img src={photo} alt={fullName} />
      ) : (
        <span>{initials}</span>
      )}
    </span>
  );
}

function HeroGaugeDecoration() {
  const ticks = Array.from({ length: 13 }, (_, i) => {
    const angle = (-135 + i * 22.5) * (Math.PI / 180);
    const x1 = 96 + Math.cos(angle) * 66;
    const y1 = 96 + Math.sin(angle) * 66;
    const x2 = 96 + Math.cos(angle) * 76;
    const y2 = 96 + Math.sin(angle) * 76;
    return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />;
  });

  return (
    <svg
      className="profile-hero-gauge"
      viewBox="0 0 160 140"
      fill="none"
      aria-hidden="true"
    >
      <circle
        cx="96"
        cy="96"
        r="84"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeOpacity="0.16"
      />
      <g stroke="currentColor" strokeWidth="1.6" strokeOpacity="0.24" strokeLinecap="round">
        {ticks}
      </g>
      <line
        x1="96"
        y1="96"
        x2="136"
        y2="48"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeOpacity="0.24"
        strokeLinecap="round"
      />
      <circle
        cx="96"
        cy="96"
        r="8"
        stroke="currentColor"
        strokeWidth="2"
        strokeOpacity="0.26"
      />
    </svg>
  );
}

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

function Advisor({ route, selected, select, entries }) {
  const [months, setMonths] = useState(12);
  const [switchCost, setSwitchCost] = useState("");
  const [monthlyCost, setMonthlyCost] = useState("");
  const forecast = route === "#advisor-cost";
  const monthTotals = new Map();
  for (const [, , amount, meta] of entries) {
    const month = (meta?.date || DEFAULT_EXPENSE_DATE).slice(0, 7);
    monthTotals.set(month, (monthTotals.get(month) || 0) + amount);
  }
  const monthly = [...monthTotals.values()].reduce((sum, cost) => sum + cost, 0) / (monthTotals.size || 1);
  const keep = monthly * months;
  const replace = Number(switchCost) + Number(monthlyCost) * months;
  const ready = [switchCost, monthlyCost].every(value => value !== "" && Number.isFinite(Number(value)) && Number(value) >= 0);

  return (
    <section className="ph-advisor">
      <a href="#overview">&lsaquo; Garage overview</a>
      <h1>AI Advisor</h1>
      <nav className="advisor-options" aria-label="Advisor tools">
        <a href="#advisor-cost" aria-current={forecast ? "page" : undefined}>Future Cost Prediction</a>
        <a href="#advisor-replace" aria-current={!forecast ? "page" : undefined}>Keep or Replace</a>
      </nav>
      <div className="advisor-panel">
        <h2>{forecast ? "Future Cost Prediction" : "Keep or Replace"}</h2>
        <div className="advisor-fields">
          <label>Vehicle<select value={selected} onChange={e => select(Number(e.target.value))}>
            {vehicles.map((v, i) => <option key={v.name} value={i}>{v.name}</option>)}
          </select></label>
          <label>Planning period<select value={months} onChange={e => setMonths(Number(e.target.value))}>
            {[3, 6, 12, 24, 36].map(n => <option key={n} value={n}>{n} months</option>)}
          </select></label>
        </div>
        <p>Logged expenses average <b>{rupees.format(monthly)}</b> per month across {monthTotals.size} {monthTotals.size === 1 ? "month" : "months"} with entries. Partial months count as full months.</p>
        {!forecast && <div className="advisor-fields">
          <label>Replacement price after selling yours (INR)<input type="number" min="0" step="any" placeholder="Enter amount" value={switchCost} onChange={e => setSwitchCost(e.target.value)} /></label>
          <label>Replacement running costs per month (INR)<input type="number" min="0" step="any" placeholder="Enter amount" value={monthlyCost} onChange={e => setMonthlyCost(e.target.value)} /></label>
        </div>}
        <div className="advisor-result" aria-live="polite">
          <span>{forecast ? "Estimated running costs" : "Cost to keep"} over {months} months</span>
          <strong>{rupees.format(keep)}</strong>
          {!forecast && (ready ? <p>Replacing would cost <b>{rupees.format(replace)}</b> over this period. {keep === replace ? "Both options cost the same." : (keep < replace ? "Keeping" : "Replacing") + " saves " + rupees.format(Math.abs(keep - replace)) + "."}</p> : <p>Enter both replacement costs as zero or more to compare.</p>)}
        </div>
        <small>{forecast ? "Assumes spending continues at the recorded monthly average." : "Compares cash outlay. Financing and vehicle values at the end of the period are excluded."}</small>
      </div>
    </section>
  );
}

export default function Dashboard({ route }) {
  const [selected, select] = useState(0);
  const [logs, setLogs] = useState(() => vehicles.map((v) => v.entries));
  const [showAllHistory, setShowAllHistory] = useState(false);
  const [profile, setProfile] = useState({
    firstName: "Ravi",
    lastName: "Varma",
    photo: null,
  });
  const [draftProfile, setDraftProfile] = useState(profile);
  const [preferences, setPreferences] = useState({
    currency: "INR (₹)",
    distance: "Kilometres",
    economy: "km/L",
  });
  const [editingPrefKey, setEditingPrefKey] = useState(null);
  const [expenseForm, setExpenseForm] = useState(() => createInitialExpenseForm(0));
  const formDialog = useRef(null);
  const prefDialog = useRef(null);
  const photoInput = useRef(null);
  const dateInputRef = useRef(null);

  const vehicle = vehicles[selected];
  const totals = logs.map((entries) =>
    entries.reduce(
      (sum, [kind, , amount]) => {
        const bucket = kind === "Petrol" ? "Petrol" : "Service";
        return { ...sum, [bucket]: sum[bucket] + amount };
      },
      { Petrol: 0, Service: 0 }
    )
  );
  const counts = logs.map((entries) =>
    entries.reduce(
      (sum, [kind]) => {
        const bucket = kind === "Petrol" ? "Petrol" : "Service";
        return { ...sum, [bucket]: sum[bucket] + 1 };
      },
      { Petrol: 0, Service: 0 }
    )
  );
  const litresTotals = logs.map((entries, idx) =>
    vehicles[idx].litres +
    entries.reduce((sum, [, , , meta]) => sum + (meta?.litres || 0), 0)
  );
  const totalsHere = totals[selected];
  const countsHere = counts[selected];
  const litresHere = litresTotals[selected];
  const currencySymbol = preferences.currency.includes("$")
    ? "$"
    : preferences.currency.includes("€")
      ? "€"
      : "₹";
  const distanceUnit = preferences.distance === "Miles" ? "mi" : "km";
  const isEditProfile = route === "#profile-edit";
  const isAdvisor = route === "#advisor-cost" || route === "#advisor-replace";
  const active =
    route === "#compare"
      ? "Compare"
      : route === "#overview" || isAdvisor
        ? "Home"
        : route === "#profile" || isEditProfile
          ? "Profile"
          : "Garage";
  const stageKey = isEditProfile ? "ProfileEdit" : active;
  const entriesHere = logs[selected];
  const visibleEntries = showAllHistory ? entriesHere : entriesHere.slice(0, 4);
  const editingPref = PREFERENCE_CONFIG.find((p) => p.key === editingPrefKey);

  function openEditProfile() {
    setDraftProfile(profile);
    window.location.hash = "#profile-edit";
  }

  function handlePhotoChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setDraftProfile((prev) => ({ ...prev, photo: reader.result }));
      }
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  }

  function saveProfile(event) {
    event.preventDefault();
    const firstName = draftProfile.firstName.trim() || profile.firstName;
    const lastName = draftProfile.lastName.trim() || profile.lastName;
    setProfile({
      firstName,
      lastName,
      photo: draftProfile.photo,
    });
    window.location.hash = "#profile";
  }

  function cancelEditProfile() {
    setDraftProfile(profile);
    window.location.hash = "#profile";
  }

  function openPreferencePicker(key) {
    setEditingPrefKey(key);
    prefDialog.current?.showModal();
  }

  function selectPreference(key, value) {
    setPreferences((prev) => ({ ...prev, [key]: value }));
    prefDialog.current?.close();
    setEditingPrefKey(null);
  }

  function openExpenseModal() {
    setExpenseForm(createInitialExpenseForm(selected));
    formDialog.current?.showModal();
  }

  function updateFuelField(field, rawValue) {
    setExpenseForm((prev) => {
      const next = { ...prev, [field]: rawValue };
      const cleanedOrder = prev.calcOrder.filter((k) => k !== field);

      if (rawValue === "") {
        if (prev.calculatedField && prev.calculatedField !== field) {
          next[prev.calculatedField] = "";
        }
        next.calcOrder = cleanedOrder;
        next.calculatedField = null;
        return next;
      }

      const nextOrder = [field, ...cleanedOrder].slice(0, 2);
      next.calcOrder = nextOrder;

      if (nextOrder.length < 2) {
        next.calculatedField = null;
        return next;
      }

      const has = (k) => nextOrder.includes(k);
      const a = Number(next.amount);
      const l = Number(next.litres);
      const p = Number(next.pricePerLitre);

      if (has("amount") && has("litres")) {
        if (a > 0 && l > 0) {
          next.pricePerLitre = formatCalcValue(a / l);
          next.calculatedField = "pricePerLitre";
        } else {
          next.calculatedField = null;
        }
      } else if (has("litres") && has("pricePerLitre")) {
        if (l > 0 && p > 0) {
          next.amount = formatCalcValue(l * p);
          next.calculatedField = "amount";
        } else {
          next.calculatedField = null;
        }
      } else if (has("amount") && has("pricePerLitre")) {
        if (a > 0 && p > 0) {
          next.litres = formatCalcValue(a / p);
          next.calculatedField = "litres";
        } else {
          next.calculatedField = null;
        }
      }

      return next;
    });
  }

  function addExpense(event) {
    event.preventDefault();
    const day = Number(expenseForm.date.split("-")[2]) || 11;
    const dateLabel = formatDayMonth(expenseForm.date);
    const isFuel = expenseForm.tab === "fuel";
    const rawAmount = isFuel
      ? Number(expenseForm.amount)
      : Number(expenseForm.expenseAmount);

    if (!rawAmount || rawAmount <= 0) return;

    const kind = isFuel ? "Petrol" : expenseForm.category;
    const meta = {
      date: expenseForm.date,
      dateLabel,
      litres: isFuel && Number(expenseForm.litres) > 0 ? Number(expenseForm.litres) : 0,
      odometer: expenseForm.odometer ? Number(expenseForm.odometer) : null,
      fullTank: isFuel ? expenseForm.fullTank : false,
      notes: !isFuel ? expenseForm.notes.trim() : "",
    };

    const entry = [kind, day, rawAmount, meta];
    const targetIdx = expenseForm.vehicleIndex;

    setLogs((previous) =>
      previous.map((list, index) =>
        index === targetIdx
          ? [entry, ...list].sort((a, b) => b[1] - a[1])
          : list
      )
    );
    select(targetIdx);
    formDialog.current?.close();
  }

  return (
    <div
      className={
        "workspace view-" +
        active.toLowerCase() +
        (isEditProfile ? " is-profile-edit" : "")
      }
    >
      {/* Desktop Top Navigation */}
      <header className="desktop-bar">
        <a className="desk-brand" href="#home" aria-label="PetrolHead landing page">
          <span className="tw:inline-flex tw:text-[#e0563c]">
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
          <a href="#profile" aria-current={active === "Profile" ? "page" : undefined}>
            Profile
          </a>
        </nav>

        <a
          href="#profile"
          className={
            "avatar-btn" + (active === "Profile" ? " is-active" : "")
          }
          aria-label="My profile"
        >
          <ProfileAvatar
            firstName={profile.firstName}
            lastName={profile.lastName}
            photo={profile.photo}
            className="avatar-btn-inner"
          />
        </a>
      </header>

      {/* Mobile Top Bar */}
      <header className="appbar">
        {isEditProfile ? (
          <>
            <a href="#profile" aria-label="Back to profile">
              <Icon name="ChevronLeft" size={24} />
            </a>
            <strong>Edit profile</strong>
            <span aria-hidden="true" />
          </>
        ) : (
          <>
            <a href="#home" aria-label="PetrolHead landing page">
              &#8592;
            </a>
            <strong>
              {active === "Compare" ? "Compare vehicles" : "PetrolHead"}
            </strong>
            <a href="#profile" aria-label="Profile">
              <Icon name={active === "Profile" ? "Bell" : "Profile"} />
            </a>
          </>
        )}
      </header>

      <main className="app-content">
        <div className="view-stage" key={stageKey}>
          {active === "Garage" && (
            <section className="garage-page">
              <div className="tw:mb-6 tw:flex tw:items-center tw:justify-between tw:gap-4">
                <h1 className="tw:text-[clamp(30px,3vw,40px)] tw:font-extrabold tw:tracking-[-0.035em] tw:leading-[1.08]">
                  My garage
                </h1>
                <button
                  type="button"
                  className="tw:inline-grid tw:size-11 tw:shrink-0 tw:place-items-center tw:rounded-full
                    tw:[border:0] tw:bg-[#ff7155] tw:p-0 tw:text-white tw:[box-shadow:0_8px_20px_rgba(255,113,85,0.35)]
                    tw:[transition:transform_0.16s_ease,opacity_0.16s_ease]
                    tw:[&:hover:not(:active)]:[transform:translateY(-1px)] tw:[&:hover]:opacity-[0.94]
                    tw:active:[transform:scale(0.94)]"
                  aria-label="Add expense"
                  onClick={openExpenseModal}
                >
                  <Icon name="Plus" size={20} />
                </button>
              </div>
              <div className="tw:grid tw:grid-cols-[1fr_1fr] tw:gap-[18px]
                tw:dashboard-mobile:grid-cols-[1fr] tw:dashboard-mobile:gap-3.5">
                {vehicles.map((v, i) => (
                  <a
                    href="#overview"
                    key={v.name}
                    className="tw:overflow-hidden tw:rounded-[22px] tw:border tw:border-[#e6e8ee] tw:bg-white
                      tw:px-6 tw:py-5 tw:text-(--ink) tw:[box-shadow:0_6px_20px_rgba(23,31,49,0.04)]
                      tw:[transition:transform_0.2s_ease,box-shadow_0.2s_ease,border-color_0.2s_ease]
                      tw:[&:hover]:[transform:translateY(-2px)] tw:[&:hover]:[box-shadow:0_12px_28px_rgba(23,31,49,0.08)]
                      tw:dashboard-mobile:border-[rgba(255,255,255,0.08)]
                      tw:dashboard-mobile:[box-shadow:0_12px_28px_rgba(0,0,0,0.28)]
                      tw:dashboard-mobile:[&:hover]:[box-shadow:0_12px_28px_rgba(0,0,0,0.28)]"
                    onClick={() => select(i)}
                  >
                    <img
                      className="tw:h-[clamp(180px,22vw,270px)] tw:w-full tw:object-contain tw:[transform:scale(1.08)]
                        tw:dashboard-mobile:h-[clamp(160px,46vw,240px)]"
                      src={v.image}
                      alt={v.name}
                    />
                    <div className="tw:mt-2 tw:flex tw:items-center tw:justify-between tw:gap-3">
                      <strong className="tw:text-[clamp(19px,1.8vw,24px)] tw:font-extrabold tw:tracking-[-0.025em]">
                        {v.name}
                      </strong>
                      <div className="tw:flex tw:items-center tw:gap-3">
                        <span className="tw:inline-flex tw:items-center tw:gap-1.5 tw:rounded-lg
                          tw:border tw:border-[#e2e5eb] tw:px-[11px] tw:py-[5px] tw:text-[14px]
                          tw:font-semibold tw:text-[#363d4a]">
                          <Icon name="Fuel" size={14} /> Petrol
                        </span>
                        <span className="tw:text-[16px] tw:font-bold">
                          {v.mileage} km/L
                        </span>
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            </section>
          )}

        {isAdvisor && <Advisor route={route} selected={selected} select={select} entries={entriesHere} />}
        {active === "Home" && !isAdvisor && (
          <section className="overview-page">
            <div className="overview-head">
              <h1>Garage overview</h1>
              <div className="tw:flex tw:items-center tw:gap-3">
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

            <div className="tw:grid tw:grid-cols-[minmax(0,1.85fr)_minmax(0,1fr)] tw:items-stretch
              tw:gap-5 tw:dashboard-compact:grid-cols-[1fr]">
              <div className="tw:grid tw:gap-4">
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

                  <div className="tw:relative tw:z-2">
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
                      onClick={openExpenseModal}
                    >
                      + Add expense
                    </button>
                  </div>
                </section>

                <a className="advisor-entry" href="#advisor-cost"><Icon name="Gauge" /><span><strong>AI Advisor</strong><small>Forecast costs or compare a replacement</small></span><Icon name="ChevronRight" /></a>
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
                      {litresHere} L of petrol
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
                  {visibleEntries.map(([kind, day, amount, meta], i) => (
                    <div className="line" key={`${kind}-${day}-${i}`}>
                      <span className="recent-item">
                        <span className="recent-icon">
                          <Icon
                            name={kind === "Petrol" ? "Fuel" : "Service"}
                            size={20}
                          />
                        </span>
                        <span>
                          <strong>{kind}</strong>
                          <small>{meta?.dateLabel || `${day} Dec`}</small>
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
                    onClick={openExpenseModal}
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
                ["Fuel used", litresTotals.map((l) => l + " L")],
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
        {active === "Profile" && !isEditProfile && (
          <section className="profile-page">
            <div className="page-head">
              <h1>My profile</h1>
            </div>

            <div className="profile-hero">
              <ProfileAvatar
                firstName={profile.firstName}
                lastName={profile.lastName}
                photo={profile.photo}
                className="profile-avatar"
              />
              <div className="profile-hero-divider" aria-hidden="true" />
              <div className="profile-hero-info">
                <h2>{`${profile.firstName} ${profile.lastName}`.trim()}</h2>
                <button
                  type="button"
                  className="edit-profile-btn"
                  onClick={openEditProfile}
                >
                  Edit profile
                </button>
              </div>
              <HeroGaugeDecoration />
            </div>

            <div className="profile-grid">
              <section className="profile-card">
                <div className="profile-card-head">
                  <h2>My garage</h2>
                  <span className="vehicle-count-pill">
                    {vehicles.length} {vehicles.length === 1 ? "vehicle" : "vehicles"}
                  </span>
                </div>
                <div className="profile-garage-list">
                  {vehicles.map((v, i) => (
                    <a
                      href="#overview"
                      key={v.name}
                      className="profile-garage-row"
                      onClick={() => select(i)}
                    >
                      <div className="profile-garage-img-wrap">
                        <img src={v.image} alt={v.name} />
                      </div>
                      <div className="profile-garage-name">
                        <strong>{v.name}</strong>
                      </div>
                    </a>
                  ))}
                </div>
              </section>

              <section className="profile-card">
                <div className="profile-card-head">
                  <h2>Preferences</h2>
                </div>
                <div className="preferences-list">
                  {PREFERENCE_CONFIG.map((item) => (
                    <button
                      type="button"
                      key={item.key}
                      className="preference-row"
                      onClick={() => openPreferencePicker(item.key)}
                    >
                      <span className="preference-label">
                        <span className="preference-icon">
                          <Icon name={item.icon} size={22} />
                        </span>
                        <span>{item.label}</span>
                      </span>
                      <span className="preference-value">
                        <span>{preferences[item.key]}</span>
                        <Icon name="ChevronRight" size={18} />
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            </div>
          </section>
        )}

        {isEditProfile && (
          <section className="edit-profile-page">
            <div className="edit-profile-head">
              <a href="#profile" className="edit-back-link" aria-label="Back to profile">
                <Icon name="ChevronLeft" size={22} />
              </a>
              <h1>Edit profile</h1>
            </div>

            <form className="edit-profile-form" onSubmit={saveProfile}>
              <div className="edit-avatar-block">
                <button
                  type="button"
                  className="edit-avatar-trigger"
                  onClick={() => photoInput.current?.click()}
                  aria-label="Change profile photo"
                >
                  <ProfileAvatar
                    firstName={draftProfile.firstName}
                    lastName={draftProfile.lastName}
                    photo={draftProfile.photo}
                    className="edit-avatar-circle"
                  />
                  <span className="edit-camera-badge" aria-hidden="true">
                    <Icon name="Camera" size={18} />
                  </span>
                </button>
                <input
                  ref={photoInput}
                  type="file"
                  accept="image/*"
                  className="tw:sr-only"
                  onChange={handlePhotoChange}
                />
                <div className="edit-photo-actions">
                  <button
                    type="button"
                    className="change-photo-btn"
                    onClick={() => photoInput.current?.click()}
                  >
                    Change photo
                  </button>
                  {draftProfile.photo && (
                    <button
                      type="button"
                      className="remove-photo-btn"
                      onClick={() =>
                        setDraftProfile((prev) => ({ ...prev, photo: null }))
                      }
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>

              <div className="profile-card edit-details-card">
                <h2>Personal details</h2>
                <label htmlFor="profile-first-name">
                  <span>First name</span>
                  <input
                    id="profile-first-name"
                    name="firstName"
                    type="text"
                    value={draftProfile.firstName}
                    onChange={(e) =>
                      setDraftProfile((prev) => ({
                        ...prev,
                        firstName: e.target.value,
                      }))
                    }
                    required
                  />
                </label>
                <label htmlFor="profile-last-name">
                  <span>Last name</span>
                  <input
                    id="profile-last-name"
                    name="lastName"
                    type="text"
                    value={draftProfile.lastName}
                    onChange={(e) =>
                      setDraftProfile((prev) => ({
                        ...prev,
                        lastName: e.target.value,
                      }))
                    }
                    required
                  />
                </label>
              </div>

              <div className="edit-actions">
                <button type="submit" className="save-profile-btn">
                  Save changes
                </button>
                <button
                  type="button"
                  className="cancel-profile-btn"
                  onClick={cancelEditProfile}
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}
        </div>
      </main>

      <nav className="dock" aria-label="Dashboard navigation">
        {[
          ["Home", "#overview"],
          ["Garage", "#garage"],
          ["Compare", "#compare"],
          ["Profile", "#profile"],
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
      </nav>

      <dialog ref={prefDialog} onClose={() => setEditingPrefKey(null)}>
        {editingPref && (
          <div className="pref-modal">
            <h2>{editingPref.label}</h2>
            <p>Choose your preferred {editingPref.label.toLowerCase()} format.</p>
            <div className="pref-options">
              {editingPref.options.map((option) => (
                <button
                  type="button"
                  key={option}
                  className={
                    "pref-option-btn" +
                    (preferences[editingPref.key] === option ? " is-selected" : "")
                  }
                  onClick={() => selectPreference(editingPref.key, option)}
                >
                  <span>{option}</span>
                  {preferences[editingPref.key] === option && (
                    <span className="pref-check">Active</span>
                  )}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="cancel-btn"
              onClick={() => prefDialog.current?.close()}
            >
              Cancel
            </button>
          </div>
        )}
      </dialog>

      <dialog ref={formDialog} className="expense-sheet">
        <div className="expense-sheet-handle" aria-hidden="true" />
        <form className="expense-sheet-form" onSubmit={addExpense}>
          <div className="expense-sheet-head">
            <h2>Add expense</h2>
            <button
              type="button"
              className="expense-sheet-close"
              onClick={() => formDialog.current?.close()}
              aria-label="Close"
            >
              <Icon name="Close" size={20} />
            </button>
          </div>

          <label className="sheet-vehicle-box" htmlFor="expense-vehicle">
            <img
              src={vehicles[expenseForm.vehicleIndex].image}
              alt=""
              className="sheet-vehicle-thumb"
            />
            <select
              id="expense-vehicle"
              value={expenseForm.vehicleIndex}
              onChange={(e) =>
                setExpenseForm((prev) => ({
                  ...prev,
                  vehicleIndex: Number(e.target.value),
                }))
              }
            >
              {vehicles.map((v, i) => (
                <option key={v.name} value={i}>
                  {v.name}
                </option>
              ))}
            </select>
            <span className="sheet-chevron" aria-hidden="true">
              <Icon name="ChevronDown" size={18} />
            </span>
          </label>

          <div className="sheet-tabs" role="tablist" aria-label="Expense type">
            <button
              type="button"
              role="tab"
              aria-selected={expenseForm.tab === "fuel"}
              className={
                "sheet-tab" + (expenseForm.tab === "fuel" ? " is-active" : "")
              }
              onClick={() =>
                setExpenseForm((prev) => ({ ...prev, tab: "fuel" }))
              }
            >
              Fuel fill
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={expenseForm.tab === "expense"}
              className={
                "sheet-tab" + (expenseForm.tab === "expense" ? " is-active" : "")
              }
              onClick={() =>
                setExpenseForm((prev) => ({ ...prev, tab: "expense" }))
              }
            >
              Vehicle expense
            </button>
          </div>

          <div
            className="sheet-date-row"
            onClick={() => dateInputRef.current?.showPicker?.() || dateInputRef.current?.focus()}
          >
            <span className="sheet-date-label">
              <Icon name="Calendar" size={19} />
              <span>Date</span>
            </span>
            <span className="sheet-date-value">
              {formatShortDate(expenseForm.date)}
            </span>
            <input
              ref={dateInputRef}
              id="expense-date"
              type="date"
              value={expenseForm.date}
              aria-label="Expense date"
              className="sheet-date-input"
              onChange={(e) =>
                setExpenseForm((prev) => ({ ...prev, date: e.target.value }))
              }
            />
          </div>

          {expenseForm.tab === "fuel" ? (
            <div className="sheet-tab-panel">
              <label className="sheet-field" htmlFor="fuel-amount">
                <span className="sheet-field-top">
                  <span>Amount ({currencySymbol})</span>
                  {expenseForm.calculatedField === "amount" && (
                    <span className="calculated-pill">Calculated</span>
                  )}
                </span>
                <input
                  id="fuel-amount"
                  type="number"
                  min="0.01"
                  step="any"
                  placeholder="1,020"
                  value={expenseForm.amount}
                  onChange={(e) => updateFuelField("amount", e.target.value)}
                  required
                />
              </label>

              <div className="sheet-two-col">
                <label className="sheet-field" htmlFor="fuel-litres">
                  <span className="sheet-field-top">
                    <span>Litres (L)</span>
                    {expenseForm.calculatedField === "litres" && (
                      <span className="calculated-pill">Calculated</span>
                    )}
                  </span>
                  <input
                    id="fuel-litres"
                    type="number"
                    min="0.01"
                    step="any"
                    placeholder="10"
                    value={expenseForm.litres}
                    onChange={(e) => updateFuelField("litres", e.target.value)}
                  />
                </label>

                <label className="sheet-field" htmlFor="fuel-price">
                  <span className="sheet-field-top">
                    <span>Price per litre ({currencySymbol})</span>
                    {expenseForm.calculatedField === "pricePerLitre" && (
                      <span className="calculated-pill">Calculated</span>
                    )}
                  </span>
                  <input
                    id="fuel-price"
                    type="number"
                    min="0.01"
                    step="any"
                    placeholder="102"
                    value={expenseForm.pricePerLitre}
                    onChange={(e) =>
                      updateFuelField("pricePerLitre", e.target.value)
                    }
                  />
                </label>
              </div>

              <p className="sheet-helper-text">
                Enter any two to calculate the third.
              </p>

              <div className="sheet-accordion">
                <button
                  type="button"
                  className="sheet-accordion-toggle"
                  aria-expanded={expenseForm.trackMileageOpen}
                  onClick={() =>
                    setExpenseForm((prev) => ({
                      ...prev,
                      trackMileageOpen: !prev.trackMileageOpen,
                    }))
                  }
                >
                  <span className="sheet-accordion-title">
                    <Icon name="Gauge" size={19} />
                    <span>Track mileage</span>
                  </span>
                  <Icon
                    name={expenseForm.trackMileageOpen ? "ChevronUp" : "ChevronDown"}
                    size={18}
                  />
                </button>

                {expenseForm.trackMileageOpen && (
                  <div className="sheet-accordion-body">
                    <label className="sheet-field" htmlFor="fuel-odometer">
                      <span className="sheet-field-top">
                        <span>Odometer ({distanceUnit})</span>
                      </span>
                      <input
                        id="fuel-odometer"
                        type="number"
                        min="0"
                        step="1"
                        placeholder="12,121"
                        value={expenseForm.odometer}
                        onChange={(e) =>
                          setExpenseForm((prev) => ({
                            ...prev,
                            odometer: e.target.value,
                          }))
                        }
                      />
                    </label>

                    <div className="sheet-switch-row">
                      <span>Filled to full tank</span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={expenseForm.fullTank}
                        aria-label="Filled to full tank"
                        className={
                          "sheet-switch" + (expenseForm.fullTank ? " is-on" : "")
                        }
                        onClick={() =>
                          setExpenseForm((prev) => ({
                            ...prev,
                            fullTank: !prev.fullTank,
                          }))
                        }
                      >
                        <span className="sheet-switch-knob" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <button type="submit" className="sheet-submit-btn">
                Save fuel fill
              </button>
            </div>
          ) : (
            <div className="sheet-tab-panel">
              <label className="sheet-field sheet-select-field" htmlFor="expense-category">
                <span className="sheet-field-top">
                  <span>Category</span>
                </span>
                <div className="sheet-select-wrap">
                  <select
                    id="expense-category"
                    value={expenseForm.category}
                    onChange={(e) =>
                      setExpenseForm((prev) => ({
                        ...prev,
                        category: e.target.value,
                      }))
                    }
                  >
                    {EXPENSE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <span className="sheet-chevron" aria-hidden="true">
                    <Icon name="ChevronDown" size={18} />
                  </span>
                </div>
              </label>

              <label className="sheet-field" htmlFor="vehicle-expense-amount">
                <span className="sheet-field-top">
                  <span>Amount ({currencySymbol})</span>
                </span>
                <input
                  id="vehicle-expense-amount"
                  type="number"
                  min="0.01"
                  step="any"
                  placeholder="1,800"
                  value={expenseForm.expenseAmount}
                  onChange={(e) =>
                    setExpenseForm((prev) => ({
                      ...prev,
                      expenseAmount: e.target.value,
                    }))
                  }
                  required
                />
              </label>

              <div className="sheet-accordion">
                <button
                  type="button"
                  className="sheet-accordion-toggle"
                  aria-expanded={expenseForm.moreDetailsOpen}
                  onClick={() =>
                    setExpenseForm((prev) => ({
                      ...prev,
                      moreDetailsOpen: !prev.moreDetailsOpen,
                    }))
                  }
                >
                  <span className="sheet-accordion-title sheet-accordion-stack">
                    <Icon name="Notes" size={19} />
                    <span>
                      <strong>More details</strong>
                      <small>Odometer and notes</small>
                    </span>
                  </span>
                  <Icon
                    name={expenseForm.moreDetailsOpen ? "ChevronUp" : "ChevronDown"}
                    size={18}
                  />
                </button>

                {expenseForm.moreDetailsOpen && (
                  <div className="sheet-accordion-body">
                    <label className="sheet-field" htmlFor="expense-odometer">
                      <span className="sheet-field-top">
                        <span>Odometer ({distanceUnit})</span>
                      </span>
                      <input
                        id="expense-odometer"
                        type="number"
                        min="0"
                        step="1"
                        placeholder="12,121"
                        value={expenseForm.odometer}
                        onChange={(e) =>
                          setExpenseForm((prev) => ({
                            ...prev,
                            odometer: e.target.value,
                          }))
                        }
                      />
                    </label>
                    <label className="sheet-field" htmlFor="expense-notes">
                      <span className="sheet-field-top">
                        <span>Notes</span>
                      </span>
                      <input
                        id="expense-notes"
                        type="text"
                        placeholder="Oil change, chain lube..."
                        value={expenseForm.notes}
                        onChange={(e) =>
                          setExpenseForm((prev) => ({
                            ...prev,
                            notes: e.target.value,
                          }))
                        }
                      />
                    </label>
                  </div>
                )}
              </div>

              <button type="submit" className="sheet-submit-btn">
                Save expense
              </button>
            </div>
          )}
        </form>
      </dialog>
    </div>
  );
}
