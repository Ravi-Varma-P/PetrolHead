# PetrolHead Product Requirements Document

**Status:** Draft for review  
**Initial audience:** Indian owners of bikes and cars  
**Platform:** Responsive React and JavaScript web app, with an installable PWA as the product target

## Product goal

Help owners answer three questions from their own records. What did this vehicle cost me this month? How does it compare with the other vehicles I own? Would keeping it, buying a more fuel-efficient vehicle, or switching to an EV cost less over time?

Start with fast manual expense logging and a clear monthly view. An owner at a fuel pump should be able to log a fill with just the amount paid. An owner with several vehicles should be able to compare their running costs over the same period. Use Indian defaults for currency (₹), distance (km), fuel volume (L), and fuel economy (km/L).

## 72-Hour Build Challenge

Feature PetrolHead on a public, mobile-friendly course portfolio. The reviewer journey is **portfolio → PetrolHead homepage → demo Garage → vehicle expenses or Compare**. Use clearly labeled sample data and allow the reviewer to enter the demo without signing in. The portfolio has its own thirty-second test: a new visitor should be able to say who built it, what they do, and what to click next. In the product demo, a new visitor should be able to explain PetrolHead and find a vehicle’s current monthly spend within 30 seconds on phone or desktop.

The first milestone is the responsive landing page and sample garage. The next demo milestone is a working expense entry that updates the dashboard and comparison. Show **AI Advisor · Coming soon** on the homepage below the working features.

## Phase 1 demo requirements

| Area | Requirement |
| --- | --- |
| Public homepage | Explain fuel and vehicle expense tracking above the fold and make **Explore Garage** easy to find. Use the supplied three-quarter-view car as the sole hero vehicle, approximately 1.5× the earlier scale, with a shadow for depth. Set the CTA text around the circular button. Show expense tracking and vehicle comparison in the scrolling feature sections. Support reduced motion. |
| Navigation | Give mobile users a visible bottom bar with Garage, Home, Compare, and Profile. **Home** in the app means the selected vehicle’s dashboard. Adapt the layout for desktop and indicate the active destination. |
| Garage | Show selectable Ford Mustang and Triumph Bonneville demo cards with the supplied images prominently sized. Selecting a vehicle opens its dashboard. Use curated vehicle imagery for the demo. |
| Dashboard | Show the selected vehicle, monthly total, fuel and other vehicle expense subtotals, recent entries, and **Add expense**. Allow the owner to view the full expense history. Display recorded fuel volume where available. |
| Compare | Compare two garage vehicles side by side over the same period. Show monthly spend and the fuel and vehicle expense breakdown. Show litres, fuel economy, or running cost per kilometre where inputs support them. Mark unavailable metrics clearly. Any demo vehicle scores must be labeled as illustrative until the scoring method is defined. |
| Profile | Provide a Profile view and an Edit Profile flow. The current prototype uses first name, last name, and an optional avatar. Saving applies the changes and returns to Profile. Canceling discards the draft. Account-backed persistence is a later milestone. |

Use a modern automotive visual style based on the supplied references. The proposed UI palette is deep navy, coral, off-white, and white. Use Google Sans where available for the intended distribution, or a similar sans-serif. Keep vehicle identity, monthly spend, and **Add expense** prominent on phone screens.

### Add expense

Both forms preselect the vehicle from the current context and default to today. The user can change either field, including selecting an earlier date for a past expense.

| Form | Fields and behavior |
| --- | --- |
| Fuel Fill | Accept amount in ₹ by itself. Litres and price per litre are optional. When any two valid values are supplied, derive the third. Put odometer and full-tank status under **Track mileage**. |
| Vehicle Expense | Require a category and amount in ₹. Start with Service, Repair, Insurance, and Other. Put odometer and notes under **More details**. |

Use one date field. Fuel station, exact time, and a separate day-of-month field are outside Phase 1. On save, add the entry to the selected vehicle’s history and update the totals for the relevant period. A fill with no known volume still counts toward spend. Leave volume-based metrics unavailable for that entry until a valid volume can be recorded or derived.

### Demo acceptance checks

- Open the public demo on phone and desktop without an account. Identify the product purpose and locate a vehicle’s monthly total within 30 seconds.
- Switch from the Bonneville to the Mustang and verify that the vehicle, total, and history change together.
- Save a ₹500 fuel fill with amount alone. Verify that the selected vehicle’s current-month fuel and overall totals rise by ₹500 and that Compare reflects the new total.
- Enter ₹500 and 5 L for a fuel fill and verify that the calculated price is ₹100/L. Backdate an expense and verify that it belongs to the selected date’s reporting period.
- Save a Service expense and verify that the other vehicle’s history and totals are unaffected.
- Edit the demo profile, then exercise both Save and Cancel. Check that each action produces the expected Profile view.

## Roadmap beyond the demo

1. **Accounts and persistent garages.** Add sign-up and login, then route signed-in owners to their own dashboards. Support manually adding bikes and cars, editing vehicle details, and keeping expense history and profile settings across visits. Use curated model images with a generic fallback. Confirm installability and decide what works offline.
2. **Capture and analytics.** Let owners photograph receipts and fuel-pump displays, review and correct the extracted fields, then save through the same expense flow. Keep manual entry available. Track petrol and diesel volumes separately. Compute mileage and cost per kilometre from sufficient records. Estimate tailpipe CO₂ from recorded litres using documented fuel-specific factors and show when volume data is incomplete.
3. **Vehicle scores and AI Advisor.** Define a comparable 0–100 score using measurable inputs such as fuel efficiency, maintenance and running costs, reliability, vehicle age, and environmental impact. Validate weights and minimum data requirements. Forecast costs from vehicle history and compare keeping the current vehicle with a more efficient replacement or an EV. Show the assumptions behind fuel, maintenance, purchase price, resale, and break-even estimates. Keep tailpipe estimates distinct from electricity-related or lifecycle estimates.
4. **Dynamic homepage imagery.** Once there is enough usage data, consider refreshing featured vehicle photos based on a defined performance metric. Confirm the comparison group, reporting period, and minimum sample size before ranking vehicles.

## Technical direction and open decisions

- React with JavaScript is the established frontend direction. ASP.NET Core Web API with C#, PostgreSQL, Entity Framework Core, and ASP.NET Core Identity are proposed for the backend. The existing Mini PC is a candidate host, with PetrolHead and FitScan running as separate services and using separate databases. Hosting and authentication choices still need confirmation.
- Confirm whether the challenge demo includes a working Add Vehicle flow or uses the two preloaded vehicles throughout. Confirm which Profile controls beyond name and avatar belong in the first release.
- Define PWA install and offline behavior, the first release’s data persistence, the scoring method, and the reporting rules for mileage and incomplete consumption records.
- Confirm the public submission URL and whether to use PetrolHead.in. Check the course brief’s prescribed portfolio workflow before submission.

## Sources

- [Start PetrolHead Project](https://chatgpt.com/g/g-p-0b3a90ba161c81918ef3d3aaecd41d26/c/6b17d8be-b1ac-83e8-aee0-49a24deb0b15) provided the product direction and design decisions. Later decisions on the single-car hero and demo vehicle names take precedence over earlier concepts.
- [72-Hour Build Challenge brief](72-Hour_Build_Challenge_C9.docx) is the local course reference. [Dashboard prototype](dashboard.jsx) provided the Profile field details.
