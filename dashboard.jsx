import React, { useEffect, useRef, useState } from "react";
import {
  EMISSIONS_SOURCE, KM_PER_MILE, SERVICE_CATEGORIES, getVehicleStats, loadGarage,
  monthLabel, saveGarage, todayISO, vehicleName,
} from "./garage-data";
import { Advisor, EvSavings, VehicleOptions, quantity, rupees } from "./garage-tools";

const icons = {
  Home: "M3 11 12 3l9 8v10h-6v-7H9v7H3Z",
  Garage: "M2 15l2-7h15l3 7v5h-3v-2H5v2H2ZM3 14h18M6 16h2m8 0h2",
  Compare: "M12 3v17m-5 1h10M3 6h18M5 6l-4 9h8Zm14 0-4 9h8Z",
  Profile: "M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM3 21c0-9 18-9 18 0Z",
  Fuel: "M4 20V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v15M3 20h13M7 7h5v4H7ZM15 9h2a2 2 0 0 1 2 2v5a2 2 0 0 0 2 2h0V8l-2-2",
  Service: "M14.7 6.3a4 4 0 0 0-5.4 5.4l-5.6 5.6a1.5 1.5 0 0 0 2.1 2.1l5.6-5.6a4 4 0 0 0 5.4-5.4l-2.3 2.3-2.1-2.1Z",
  Gauge: "M12 14l4-4M4.5 16.5a9 9 0 1 1 15 0",
  Bolt: "M13 2 4 14h7l-1 8 10-12h-8Z",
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
  More: "M5 12h.01M12 12h.01M19 12h.01",
  Notes: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Zm0 0v6h6M8 13h8M8 17h5",
};

const EXPENSE_CATEGORIES = [
  ...SERVICE_CATEGORIES,
  "Insurance",
  "Accessories",
  "Parking & Tolls",
  "Wash & Detailing",
  "Other",
];

function createInitialExpenseForm(vehicleId, tab = "fuel") {
  return {
    vehicleId,
    tab,
    date: todayISO(),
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
  if (!isoDate) return "Choose date";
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

function HeroGaugeDecoration({ className = "profile-hero-gauge" }) {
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
      className={className}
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

function OverviewToolCard({ href, title, description, icon, children }) {
  return (
    <a className="advisor-entry overview-banner" href={href}>
      <span className="overview-banner-badge"><Icon name={icon} /></span>
      <span className="overview-banner-copy">
        <strong>{title}</strong>
        <small>{description}</small>
      </span>
      <span className="overview-banner-arrow"><Icon name="ChevronRight" size={16} /></span>
      {children}
    </a>
  );
}

function VehicleCardActions({ vehicle, select, edit }) {
  const [open, setOpen] = useState(false);
  const details = useRef(null);
  const trigger = useRef(null);
  const panelId = "garage-actions-" + vehicle.id;

  useEffect(() => {
    if (!open) return;
    function closeOutside(event) {
      if (!details.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);

  function close() {
    trigger.current.focus();
    setOpen(false);
  }

  return (
    <div className="garage-card-details" ref={details}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={event => {
        if (open && event.key === "Escape") {
          event.preventDefault();
          close();
        }
      }}>
      <button type="button" className="garage-more" ref={trigger} title="More details"
        aria-label={"More details for " + vehicleName(vehicle)}
        aria-expanded={open} aria-controls={panelId} onClick={() => setOpen(value => !value)}>
        <Icon name="More" size={20} />
      </button>
      <div className="garage-card-actions" id={panelId} hidden={!open}>
        <a href="#fuel-logs" onClick={() => { select(vehicle.id); setOpen(false); }}>Fuel logs</a>
        <a href="#service-history" onClick={() => { select(vehicle.id); setOpen(false); }}>Service history</a>
        <button type="button" aria-label={"Edit " + vehicleName(vehicle)} onClick={() => { close(); edit(vehicle); }}>Edit</button>
      </div>
    </div>
  );
}

export default function Dashboard({ route }) {
  const [vehicles, setVehicles] = useState(loadGarage);
  const [selectedId, select] = useState(() => vehicles[0]?.id);
  const [period, setPeriod] = useState(() => todayISO().slice(0, 7));
  const [showAllHistory, setShowAllHistory] = useState(false);
  const [compareIds, setCompareIds] = useState([]);
  const [vehicleDraft, setVehicleDraft] = useState(null);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const vehicleDialog = useRef(null);
  useEffect(() => saveGarage(vehicles), [vehicles]);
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
  const [expenseForm, setExpenseForm] = useState(() => createInitialExpenseForm(selectedId));
  const formDialog = useRef(null);
  const prefDialog = useRef(null);
  const photoInput = useRef(null);
  const dateInputRef = useRef(null);

  const vehicle = vehicles.find(item => item.id === selectedId) ?? vehicles[0];
  const expenseVehicle = vehicles.find(item => item.id === expenseForm.vehicleId) ?? vehicle;
  const stats = getVehicleStats(vehicle?.entries ?? [], period);
  const months = [...new Set([period, todayISO().slice(0, 7), ...vehicles.flatMap(item =>
    item.entries.map(entry => entry.date.slice(0, 7))
  )])].sort().reverse();
  const compared = [
    vehicles.find(item => item.id === compareIds[0]) ?? vehicles[0],
  ];
  compared.push(vehicles.find(item => item.id === compareIds[1] && item !== compared[0])
    ?? vehicles.find(item => item !== compared[0]));
  const comparisonMetrics = route === "#compare" && compared.every(Boolean)
    ? compared.map(item => getVehicleStats(item.entries, period))
    : [];

  const distanceUnit = preferences.distance === "Miles" ? "mi" : "km";
  const distanceFactor = distanceUnit === "mi" ? KM_PER_MILE : 1;
  const isEditProfile = route === "#profile-edit";
  const isAdvisor = route === "#advisor-cost" || route === "#advisor-replace";
  const isEv = route === "#ev-savings";
  const isFuelHistory = route === "#fuel-logs";
  const isHistory = isFuelHistory || route === "#service-history";
  const active =
    route === "#compare"
      ? "Compare"
      : route === "#overview" || isAdvisor || isEv
        ? "Home"
        : route === "#profile" || isEditProfile
          ? "Profile"
          : "Garage";
  const stageKey = isEditProfile || isHistory || isEv ? route : active;
  const monthlyEntries = vehicle?.entries.filter(entry => entry.date.startsWith(period)) ?? [];
  const visibleEntries = showAllHistory ? monthlyEntries : monthlyEntries.slice(0, 4);
  const editingPref = PREFERENCE_CONFIG.find((p) => p.key === editingPrefKey);

  const periodPicker = (
    <select className="pill-select" aria-label="Reporting month" value={period} onChange={event => setPeriod(event.target.value)}>
      {months.map(month => <option key={month} value={month}>{monthLabel(month)}</option>)}
    </select>
  );

  function showMileage(mileage) {
    if (mileage == null) return "—";
    const unit = preferences.economy;
    const value = unit === "L/100km" ? 100 / mileage : unit === "mpg" ? mileage * 3.785411784 / KM_PER_MILE : mileage;
    return `${quantity.format(value)} ${unit}`;
  }

  function openVehicleEditor(item) {
    setVehicleDraft(item ?? { brand: "", model: "", type: "Bike", fuelType: "Petrol", score: "" });
    setConfirmRemove(false);
    vehicleDialog.current.showModal();
  }

  function saveVehicle(event) {
    event.preventDefault();
    const brand = vehicleDraft.brand.trim();
    const model = vehicleDraft.model.trim();
    if (!brand || !model) {
      const field = event.currentTarget.elements[!brand ? "brand" : "model"];
      field.setCustomValidity("Enter a name.");
      field.reportValidity();
      return;
    }
    const original = vehicles.find(item => item.id === vehicleDraft.id);
    const sameVehicle = original?.type === vehicleDraft.type && original.brand === brand && original.model === model;
    const sampleScore = Boolean(sameVehicle && vehicleDraft.sampleScore);
    const score = (vehicleDraft.sampleScore && !sampleScore) || vehicleDraft.score === "" || vehicleDraft.score == null
      ? null
      : Number(vehicleDraft.score);
    const next = {
      ...vehicleDraft, brand, model, score,
      id: vehicleDraft.id ?? crypto.getRandomValues(new Uint32Array(4)).join("-"),
      image: sameVehicle ? original.image : vehicleDraft.type === "Bike" ? "bike.webp" : "car.webp",
      sampleScore,
      entries: vehicleDraft.entries ?? [],
    };
    setVehicles(previous => vehicleDraft.id
      ? previous.map(item => item.id === next.id ? next : item)
      : [...previous, next]);
    select(next.id);
    vehicleDialog.current.close();
  }

  function removeVehicle() {
    setVehicles(previous => previous.filter(item => item.id !== vehicleDraft.id));
    vehicleDialog.current.close();
  }

  function changeCompared(slot, id) {
    const next = compared.map(item => item?.id);
    if (next[1 - slot] === id) next[1 - slot] = next[slot];
    next[slot] = id;
    setCompareIds(next);
  }

  function renderEntries(entries) {
    return (
      <div className="recent-list">
        {entries.map((entry, index) => (
          <div className="line entry-line" key={`${entry.date}-${index}`}>
            <div className="recent-item">
              <span className="recent-icon"><Icon name={entry.fuel ? "Fuel" : "Service"} size={20} /></span>
              <div>
                <strong>{entry.kind}</strong>
                <small>{[
                  formatShortDate(entry.date),
                  entry.litres > 0 && `${quantity.format(entry.litres)} L`,
                  entry.pricePerLitre > 0 && `${rupees.format(entry.pricePerLitre)}/L`,
                  entry.odometer != null && `${quantity.format(entry.odometer / distanceFactor)} ${distanceUnit}`,
                  entry.fuel && entry.fullTank && "Full tank",
                ].filter(Boolean).join(" · ")}</small>
                {entry.notes && <small className="entry-notes">{entry.notes}</small>}
              </div>
            </div>
            <b className="recent-amt">{rupees.format(entry.amount)}</b>
          </div>
        ))}
      </div>
    );
  }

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

  function openExpenseModal(tab = "fuel") {
    if (!vehicle) return;
    setExpenseForm(createInitialExpenseForm(vehicle.id, tab));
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
    const isFuel = expenseForm.tab === "fuel";
    const amount = Number(isFuel ? expenseForm.amount : expenseForm.expenseAmount);
    if (!expenseVehicle || !expenseForm.date || !Number.isFinite(amount) || amount <= 0) return;
    const entry = {
      date: expenseForm.date,
      kind: isFuel ? expenseVehicle.fuelType : expenseForm.category,
      fuel: isFuel,
      amount,
      litres: isFuel ? Number(expenseForm.litres) : 0,
      pricePerLitre: isFuel ? Number(expenseForm.pricePerLitre) : 0,
      odometer: expenseForm.odometer === "" ? null : Number(expenseForm.odometer) * distanceFactor,
      fullTank: isFuel && expenseForm.fullTank,
      notes: isFuel ? "" : expenseForm.notes.trim(),
    };

    setVehicles(previous => previous.map(item => item.id === expenseVehicle.id
      ? { ...item, entries: [entry, ...item.entries].sort((a, b) => b.date.localeCompare(a.date)) }
      : item));
    select(expenseVehicle.id);
    setPeriod(entry.date.slice(0, 7));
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
          {active === "Garage" && !isHistory && (
            <section className="garage-page">
              <div className="page-head garage-head">
                <h1>My garage</h1>
                <div className="garage-head-actions">
                  {vehicle && <button type="button" className="secondary-action" onClick={() => openExpenseModal()}>Add expense</button>}
                  <button type="button" className="garage-add garage-add-vehicle" aria-label="Add vehicle" onClick={() => openVehicleEditor()}>
                    <Icon name="Plus" size={20} /> <span>Add vehicle</span>
                  </button>
                </div>
              </div>
              {vehicles.length === 0 && <div className="advisor-panel"><p>Add a bike or car to start your garage.</p></div>}
              <div className="garage-grid">
                {vehicles.map(item => (
                  <article className="garage-card" key={item.id}>
                    <a className="garage-card-main" href="#overview" onClick={() => select(item.id)}>
                      <img src={item.image} alt="" />
                      {(item.image === "bike.webp" || item.image === "car.webp") && <small className="garage-image-note">Illustrative image</small>}
                      <div className="garage-card-title">
                        <strong>{vehicleName(item)}</strong>
                        <div className="garage-card-stats">
                          <span className="garage-fuel"><Icon name="Fuel" size={14} /> {item.fuelType}</span>
                          <span className="garage-mileage">{showMileage(getVehicleStats(item.entries).mileage)}</span>
                        </div>
                      </div>
                    </a>
                    <VehicleCardActions vehicle={item} select={select} edit={openVehicleEditor} />
                  </article>
                ))}
              </div>
            </section>
          )}

          {isHistory && vehicle && (
            <section className="ph-advisor">
              <a className="tool-back" href="#garage">&#8249; My garage</a>
              <div className="page-head tool-head"><h1>{isFuelHistory ? "Fuel logs" : "Service history"}</h1></div>
              <nav className="advisor-options" aria-label="Vehicle history">
                <a href="#fuel-logs" aria-current={isFuelHistory ? "page" : undefined}>Fuel logs</a>
                <a href="#service-history" aria-current={!isFuelHistory ? "page" : undefined}>Service history</a>
              </nav>
              <section className="recent">
                <div className="history-head">
                  <select className="pill-select" aria-label="History vehicle" value={vehicle.id} onChange={event => select(event.target.value)}>
                    <VehicleOptions vehicles={vehicles} />
                  </select>
                  <button type="button" className="garage-add" onClick={() => openExpenseModal(isFuelHistory ? "fuel" : "expense")}>
                    <Icon name="Plus" size={20} /> {isFuelHistory ? "Log fuel" : "Log service"}
                  </button>
                </div>
                {vehicle.entries.some(entry => isFuelHistory ? entry.fuel : SERVICE_CATEGORIES.includes(entry.kind))
                  ? renderEntries(vehicle.entries.filter(entry => isFuelHistory ? entry.fuel : SERVICE_CATEGORIES.includes(entry.kind)))
                  : <p className="tool-muted">{isFuelHistory ? "No fuel fills logged yet." : "No service, repair or spare-part expenses logged yet."}</p>}
              </section>
            </section>
          )}

          {!vehicle && (active === "Home" || active === "Compare" || isHistory) && (
            <section className="advisor-panel empty-tool">
              <h1>{isAdvisor ? "AI Advisor" : isEv ? "EV savings" : active === "Compare" ? "Compare vehicles" : isHistory ? "Vehicle history" : "Garage overview"}</h1>
              <p>Add a bike or car to get started.</p>
              <a className="garage-add" href="#garage">Open my garage</a>
            </section>
          )}
          {isAdvisor && vehicle && <Advisor route={route} vehicle={vehicle} select={select} vehicles={vehicles} />}
          {active === "Home" && !isAdvisor && !isEv && vehicle && (
            <section className="overview-page">
              <div className="overview-head">
                <h1>Garage overview</h1>
                <div className="tw:flex tw:items-center tw:gap-3">
                  <select
                    id="overview-vehicle-select"
                    name="vehicle"
                    className="pill-select"
                    aria-label="Select vehicle"
                    value={vehicle.id}
                    onChange={(e) => select(e.target.value)}
                  >
                    <VehicleOptions vehicles={vehicles} />
                  </select>
                  {periodPicker}
                </div>
              </div>

              <div className="overview-grid">
                <section className="detail">
                  <div className="detail-select-wrap">
                    <select
                      id="mobile-vehicle-select"
                      name="mobileVehicle"
                      aria-label="Choose vehicle"
                      value={vehicle.id}
                      onChange={(e) => select(e.target.value)}
                    >
                      <VehicleOptions vehicles={vehicles} />
                    </select>
                    {periodPicker}
                  </div>

                  <img
                    className="detail-img"
                    data-vehicle-type={vehicle.type}
                    src={vehicle.image}
                    alt=""
                  />

                  <div className="spotlight-info">
                    <div className="spotlight-copy">
                      <span className="spotlight-brand">{vehicle.brand}</span>
                      <h2 className="spotlight-model">{vehicle.model}</h2>
                    </div>

                    <div>
                      <span className="expense-kicker">Monthly expenses</span>
                      <strong className="expense-total">
                        {rupees.format(stats.total)}
                      </strong>

                      <div className="mobile-lines">
                        <div className="line">
                          <span className="line-label">
                            <Icon name="Fuel" size={19} /> <a href="#fuel-logs">Fuel</a>
                          </span>
                          <b>{rupees.format(stats.fuelCost)}</b>
                        </div>
                        <div className="line">
                          <span className="line-label">
                            <Icon name="Service" size={19} /> <a href="#service-history">Service</a>
                          </span>
                          <b>{rupees.format(stats.serviceCost)}</b>
                        </div>
                        {stats.otherCost > 0 && <div className="line">
                          <span className="line-label"><Icon name="Coins" size={19} /> Other expenses</span>
                          <b>{rupees.format(stats.otherCost)}</b>
                        </div>}
                      </div>

                      <button
                        type="button"
                        className="add"
                        onClick={() => openExpenseModal()}
                      >
                        + Add expense
                      </button>
                    </div>
                  </div>
                </section>

                <div className="overview-tools">
                  <OverviewToolCard
                    href="#advisor-cost"
                    icon="Gauge"
                    title="AI Advisor"
                    description="Forecast costs or compare keeping, repairing and replacing"
                  >
                    <HeroGaugeDecoration className="overview-banner-gauge" />
                  </OverviewToolCard>
                  <OverviewToolCard
                    href="#ev-savings"
                    icon="Bolt"
                    title="EV savings calculator"
                    description="Estimate charging costs, annual savings and payback"
                  >
                    <span className="overview-banner-mark"><Icon name="Bolt" size={104} /></span>
                  </OverviewToolCard>
                  <div className="split-costs">
                    <a className="cost-tile" href="#fuel-logs">
                      <div className="tile-icon"><Icon name="Fuel" size={22} /></div>
                      <div className="tile-main"><small>Fuel</small><strong>{rupees.format(stats.fuelCost)}</strong></div>
                      <span className="tile-sub">{stats.fuelCount} {stats.fuelCount === 1 ? "fill" : "fills"}</span>
                    </a>
                    <a className="cost-tile" href="#service-history">
                      <div className="tile-icon"><Icon name="Service" size={22} /></div>
                      <div className="tile-main"><small>Service</small><strong>{rupees.format(stats.serviceCost)}</strong></div>
                      <span className="tile-sub">{stats.serviceCount} {stats.serviceCount === 1 ? "entry" : "entries"}</span>
                    </a>
                    {stats.otherCost > 0 && <div className="cost-tile">
                      <div className="tile-icon"><Icon name="Coins" size={22} /></div>
                      <div className="tile-main"><small>Other expenses</small><strong>{rupees.format(stats.otherCost)}</strong></div>
                    </div>}
                  </div>
                </div>

                <section className="recent overview-expenses">
                  <header className="overview-expenses-head overview-banner">
                    <span className="overview-banner-badge"><Icon name="Notes" /></span>
                    <h2 className="overview-banner-copy">Recent expenses</h2>
                    <span className="overview-banner-mark"><Icon name="Notes" size={100} /></span>
                  </header>
                  <div className="overview-expenses-body">
                    {visibleEntries.length ? renderEntries(visibleEntries) : <p className="tool-muted">No expenses this month.</p>}
                    {monthlyEntries.length > 4 && (
                      <button type="button" className="history-toggle" onClick={() => setShowAllHistory(open => !open)}>
                        {showAllHistory ? "Show fewer" : "View all monthly expenses"}
                      </button>
                    )}
                  </div>
                </section>
              </div>

              <div className="insights-grid">
                <section className="recent">
                  <h2>Mileage</h2>
                  <strong className="insight-value">{showMileage(stats.mileage)}</strong>
                  <p className="tool-muted">{stats.mileage == null
                    ? "Log two full tanks with odometer readings and record litres for every fill between them."
                    : "Based on full-tank intervals ending this month."}</p>
                  <a className="history-toggle" href="#fuel-logs">View fuel logs</a>
                </section>
                <section className="recent">
                  <h2>Environmental impact</h2>
                  <strong className="insight-value">{stats.litres > 0 ? quantity.format(stats.co2) + " kg CO\u2082" : "\u2014"}</strong>
                  <p className="tool-muted">{stats.litres > 0 ? "Estimated tailpipe emissions from " + quantity.format(stats.litres) + " L logged this month." : "Log a fill with litres to estimate tailpipe emissions."}</p>
                  {stats.missingVolume > 0 && <p className="tool-muted">{stats.missingVolume} {stats.missingVolume === 1 ? "fill is" : "fills are"} missing litres.</p>}
                  <a className="history-toggle" href={EMISSIONS_SOURCE} target="_blank" rel="noreferrer">EPA emission factors</a>
                </section>
              </div>

              <div className="overview-garage">
                <div className="overview-garage-head">
                  <h2>My garage</h2>
                  <a href="#compare">Compare vehicles &#8594;</a>
                </div>
                <div className="mini-fleet">
                  {vehicles.map(item => (
                    <button type="button" key={item.id}
                      className={item.id === vehicle.id ? "mini-card is-selected" : "mini-card"}
                      onClick={() => select(item.id)}>
                      <img src={item.image} alt="" />
                      <div className="mini-info">
                        <strong>{vehicleName(item)}</strong>
                        <span>{item.type} &middot; {item.fuelType}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </section>
          )}

          {isEv && vehicle && (
            <EvSavings vehicles={vehicles} vehicle={vehicle} select={select} stats={getVehicleStats(vehicle.entries)} />
          )}
          {active === "Compare" && vehicle && (
            <section className="compare-page">
              <div className="page-head compare-desktop-head"><h1>Compare vehicles</h1></div>
              <div className="compare-stack">
                <div className="comparison">
                  <div className="compare-month">{periodPicker}</div>
                  {vehicles.length < 2 && <p className="tool-muted">Add another vehicle to compare costs and mileage.</p>}
                  <div className="pair compare-vehicles-row">
                    {compared.filter(Boolean).map((item, index) => (
                      <div className="compare-vehicle" key={index}>
                        <img src={item.image} alt="" />
                        <select className="pill-select" value={item.id}
                          aria-label={index === 0 ? "First vehicle" : "Second vehicle"}
                          onChange={event => changeCompared(index, event.target.value)}>
                          <VehicleOptions vehicles={vehicles} />
                        </select>
                        <div className="compare-score">
                          <small>{item.sampleScore ? "Sample score" : "Owner score"}</small>
                          <span className="score-pill">
                            {item.score == null ? "Unrated" : <><b>{item.score}</b>/100</>}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                  {comparisonMetrics.length > 0 && [
                      ["Total expenses", comparisonMetrics.map(item => rupees.format(item.total))],
                      ["Mileage", comparisonMetrics.map(item => showMileage(item.mileage))],
                      ["Fuel logged", comparisonMetrics.map(item => item.litres > 0
                        ? quantity.format(item.litres) + " L" + (item.missingVolume ? " recorded" : "")
                        : "—")],
                      ["Fuel cost", comparisonMetrics.map(item => rupees.format(item.fuelCost))],
                      ["Service costs", comparisonMetrics.map(item => rupees.format(item.serviceCost))],
                      ["Other expenses", comparisonMetrics.map(item => rupees.format(item.otherCost))],
                    ].map(([label, values]) => (
                      <div className="metric" key={label}>
                        <small>{label}</small>
                        <div className="pair">{values.map((value, index) => <b key={index}>{value}</b>)}</div>
                      </div>
                    ))}
                  <a className="history-toggle score-link" href="#garage">Manage scores in My garage</a>
                </div>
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
                    {vehicles.map(item => (
                      <a
                        href="#overview"
                        key={item.id}
                        className="profile-garage-row"
                        onClick={() => select(item.id)}
                      >
                        <div className="profile-garage-img-wrap">
                          <img src={item.image} alt="" />
                        </div>
                        <div className="profile-garage-name">
                          <strong>{vehicleName(item)}</strong>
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
            <p>{editingPrefKey === "currency"
              ? "Choose your preferred currency. Demo expenses and estimates use INR."
              : "Choose your preferred " + editingPref.label.toLowerCase() + " format."}</p>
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

      <dialog ref={vehicleDialog} className="expense-sheet" aria-labelledby="vehicle-editor-title">
        <div className="expense-sheet-handle" aria-hidden="true" />
        {vehicleDraft && (
          <form className="expense-sheet-form" onSubmit={saveVehicle}>
            <div className="expense-sheet-head">
              <h2 id="vehicle-editor-title">{confirmRemove ? "Remove vehicle?" : vehicleDraft.id ? "Edit vehicle" : "Add vehicle"}</h2>
              <button type="button" className="expense-sheet-close" aria-label="Close" onClick={() => vehicleDialog.current.close()}>
                <Icon name="Close" size={20} />
              </button>
            </div>
            {confirmRemove ? (
              <>
                <p className="tool-muted">Remove {vehicleName(vehicleDraft)} and its expense history from this browser?</p>
                <button type="button" className="sheet-submit-btn" onClick={removeVehicle}>Remove vehicle</button>
                <button type="button" className="secondary-action" onClick={() => setConfirmRemove(false)}>Cancel</button>
              </>
            ) : (
              <>
                <div className="sheet-two-col">
                  <label className="sheet-field">
                    <span className="sheet-field-top">Make</span>
                    <input name="brand" type="text" value={vehicleDraft.brand} required maxLength={40} autoFocus
                      onChange={event => {
                        event.target.setCustomValidity("");
                        setVehicleDraft({ ...vehicleDraft, brand: event.target.value });
                      }} />
                  </label>
                  <label className="sheet-field">
                    <span className="sheet-field-top">Model</span>
                    <input name="model" type="text" value={vehicleDraft.model} required maxLength={50}
                      onChange={event => {
                        event.target.setCustomValidity("");
                        setVehicleDraft({ ...vehicleDraft, model: event.target.value });
                      }} />
                  </label>
                </div>
                <div className="sheet-two-col">
                  {[
                    ["type", "Vehicle type", ["Bike", "Car"]],
                    ["fuelType", "Fuel type", ["Petrol", "Diesel"]],
                  ].map(([key, label, options]) => (
                    <label className="sheet-field" key={key}>
                      <span className="sheet-field-top">{label}</span>
                      <span className="sheet-select-wrap">
                        <select value={vehicleDraft[key]} onChange={event => setVehicleDraft({ ...vehicleDraft, [key]: event.target.value })}>
                          {options.map(option => <option key={option}>{option}</option>)}
                        </select>
                        <Icon name="ChevronDown" size={18} />
                      </span>
                    </label>
                  ))}
                </div>
                <label className="sheet-field">
                  <span className="sheet-field-top">Owner score (0–100, optional)</span>
                  <input type="number" min="0" max="100" step="1"
                    value={vehicleDraft.sampleScore ? "" : vehicleDraft.score ?? ""}
                    onChange={event => setVehicleDraft({ ...vehicleDraft, score: event.target.value, sampleScore: false })} />
                </label>
                <button type="submit" className="sheet-submit-btn">{vehicleDraft.id ? "Save changes" : "Add vehicle"}</button>
                {vehicleDraft.id && <button type="button" className="text-action" onClick={() => setConfirmRemove(true)}>Remove vehicle</button>}
              </>
            )}
          </form>
        )}
      </dialog>

      <dialog ref={formDialog} className="expense-sheet" aria-labelledby="expense-title">
        <div className="expense-sheet-handle" aria-hidden="true" />
        <form className="expense-sheet-form" onSubmit={addExpense}>
          <div className="expense-sheet-head">
            <h2 id="expense-title">Add expense</h2>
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
            {expenseVehicle && <img src={expenseVehicle.image} alt="" className="sheet-vehicle-thumb" />}
            <select
              id="expense-vehicle"
              aria-label="Expense vehicle"
              value={expenseVehicle?.id ?? ""}
              onChange={(e) =>
                setExpenseForm((prev) => ({
                  ...prev,
                  vehicleId: e.target.value,
                }))
              }
            >
              <VehicleOptions vehicles={vehicles} />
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
              max={todayISO()}
              required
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
                  <span>Amount (&#8377;)</span>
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
                    <span>Price per litre (&#8377;)</span>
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
                    {(route === "#service-history" ? SERVICE_CATEGORIES : EXPENSE_CATEGORIES).map((cat) => (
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
                  <span>Amount (&#8377;)</span>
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
