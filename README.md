# Mundkar Realty — Real Estate Developer ERP & CRM

A complete ERP & CRM built specifically for **Mundkar Realty**, running in the browser with a **shared cloud backend (Firebase)**. Only accounts you add yourself (in the Firebase console) can sign in, and every record anyone on your team adds is instantly visible to everyone else — no more per-device, per-browser data silos.

There is **no demo company, no sample projects, no dummy customers, no fake payments, and no placeholder chart data anywhere in this build.** Every table starts empty and every number on the Dashboard starts at zero/"No Data" until you enter real records.

---

## 1. Files

| File | Purpose |
|---|---|
| `index.html` | Page shell — login screen + app layout (sidebar, topbar, content area) |
| `styles.css` | Full design system — premium navy & gold real-estate theme, light/dark mode, responsive layout |
| `script.js`  | Entire application logic — module configuration, CRUD engine, dashboard, reports, settings |
| `icon-logo.png` | Your Mundkar Realty emblem, used as the small sidebar badge |
| `full-logo.png` | Your full Mundkar Realty logo (with text), shown on the sign-in screen |
| `manifest.json` | Makes the ERP installable as an app on phones/desktops ("Add to Home Screen") |
| `sw.js` | Service worker — caches the app so it opens instantly and still works with a weak/no connection |
| `icon-192.png` | App icon (small size) used when installed on a phone or desktop |
| `icon-512.png` | App icon (large size) used when installed on a phone or desktop |
| `README.md`  | This file |

## 2. How to run

1. Download all ten files into the **same folder**.
2. Double-click `index.html` (or open it in Chrome / Edge / Firefox / Safari).
3. That's it — the ERP loads immediately. No build step, no npm install, no server.

> Tip: for the best experience, keep all files together and don't rename them — `index.html` loads `styles.css` and `script.js` by relative path.

## 3. Logging in

This ERP uses **real, secure sign-in via Firebase Authentication**. Nobody can create their own account from the login screen — only people you (the Admin) add manually inside the **Firebase console → Authentication → Users → Add user** can sign in.

The login screen asks for:
- **Email + Password** — this is checked against Firebase Authentication. Wrong credentials or an unregistered email will show an error and block access.
- **Full Name** and **Role** — only needed the *first* time a person signs in on any device; after that, their name and role are remembered automatically (stored against their account in the cloud), so they don't need to retype it.

Roles available out of the box:
1. Chairman / Owner
2. Director
3. Project Manager
4. Sales Manager
5. Sales Executive
6. Accountant
7. Site Engineer
8. Purchase Manager
9. HR Manager
10. Customer
11. Admin

You can add custom roles any time under **Settings → User Roles**, and control exactly which modules each role can see under **Settings → Permissions**.

## 4. Modules included

1. **Dashboard** — KPI cards (Revenue, Collections, Pending Payments, Inventory Status, Construction Progress, Lead Summary), a live leads-by-status bar chart, an inventory breakdown donut, a **Firm/Project-wise inventory chart** (how many units are available vs. sold per firm), and recent bookings/receipts — all computed from your own data, all starting empty.
2. **Lead Management** — New Lead, Follow Up, Lead Source, Site Visit, Lead Status, Lead Conversion
3. **Customer CRM** — Customer Master, Customer Documents, Communication History, Customer Support
4. **Projects Management** — Firm Master, Project Master, Wing Master, Floor Master, Unit Master (Unit Master now captures **Total Consideration (₹)** instead of a per-sq.ft rate)
5. **Inventory Management** — Flat Inventory, Shop Inventory, Parking Inventory, Availability Status, and Booking Status — all five are now **read-only, auto-synced views** pulled live from Projects Management → Unit Master. There's nothing to type here; add or update a unit once in Unit Master and it appears in the right inventory view automatically.
6. **Booking Management** — Booking Form (📄 downloadable, logo-branded PDF, now shows the Unit's Total Consideration alongside the Booking Amount), **Allotment Letter** (📄 downloadable PDF, ready for the client to sign), Unit Allocation, Booking Approval, Agreement Tracking
7. **Payment Management** — Payment Schedule, Receipts (📄 downloadable PDF receipts), **Outstanding Amount (fully auto-calculated — no manual entry)**, Demand Letters, Collection Tracking
8. **Accounting & Finance** — Cash Book, Bank Book, Journal Entries, Ledger (each now with a Firm + cascading Project field so every transaction can be tied to a project), Sale Amount, Capital Amount, Loan Amount, an auto-calculated **Sale, Capital & Loan Summary** (all three combined, firm-wise), Profit & Loss, Balance Sheet, GST Reports
9. **Construction Management** — DPR (Daily Progress Report), Site Updates, Progress Tracking
10. **Procurement & Materials** — Purchase Orders, Material Inward, Material Consumption, Stock Register
11. **Administration** — Contractor Bills, Contractor Payments (record each payment separately, on its own date), Work Orders, an auto-calculated **Contractor Paid Bill & Balance** summary, Vendor Management, Material Payments (record each payment separately, on its own date), and an auto-calculated **Material Bill Paid & Balance** summary
12. **HR & Payroll** — Employee Master, Attendance, Salary Processing, Leave Management
13. **Labour Management** — Labour Attendance, Labour Payments, Contractor Labour Tracking
14. **RERA Management** — Project Registration, RERA Documents, Compliance Tracker
15. **Document Management** — Upload Documents, Search Documents, Download Documents
16. **Budget & Cost Estimate** — Project Budget Estimate, Actual Cost Tracking (with real construction cost categories — Land, Legal/Stamp Duty, Cement, Steel/TMT, Bricks, Sand, Labour Wages, Marketing, Utilities, etc.), Sales Target / Estimate, plus three **auto-calculated** views: Sales Budget vs Actual, Budget vs Actual Summary, and a **Project Dashboard** (Total Sales, Total Collected, Total Expenses, Gross Profit, Net Cash Profit — per firm, modeled directly on the dashboard structure supplied)
17. **Reports & Analytics** — Sales, Collection, Inventory, Construction and Financial reports — each a live, read-only, CSV-exportable view built from the modules above
18. **Settings** — Company Settings, Team Members, User Roles, Permissions, Notification Settings (Company Settings, Team Members, User Roles and Permissions are restricted to the **Chairman / Owner** role — everyone else only sees Notification Settings here)

Every data-entry module above gives you a **form to add records** and a **table to manage them**, with search, edit, delete and CSV export on every table. A few sections (Outstanding Amount, Sales Budget vs Actual, Budget vs Actual Summary) are **read-only and auto-calculated** — there's nothing to type in, the numbers work themselves out live from your other records.

### PDF documents

Three places generate a ready-to-print, logo-branded PDF via a **📄 PDF** button next to each record — all in a proper letter format with clearly boxed Client Details, Property Details, and Payment Details sections:
- **Booking Form** (Booking Management) — Client Details, Property Details (Firm + Unit), and Booking & Payment Details (date, amount, payment mode/plan, sales executive), with a signature line for the customer and an authorized signatory line.
- **Allotment Letter** (Booking Management) — a formal letter addressed to the client confirming the unit allotment, with a Client Details box, a Property Details box, optional custom terms, and signature lines — ready for the client to sign and return.
- **Payment Receipts / Vouchers** (Payment Management) — Client Details (auto-pulled from the linked Booking), Property Details, and Payment Details (receipt no., date, mode, received by), with the amount received highlighted and a signature line.

The header shows your company name and, if filled in under **Settings → Company Settings**, your address/phone/email/GSTIN as a proper letterhead — no generic tagline. These PDFs are generated entirely in your browser (via the jsPDF library, loaded from a CDN — an internet connection is needed the moment you click "PDF") and download straight to your device; no data is sent anywhere else to create them.

### Details you've already entered fill themselves in

Several forms now auto-fill related fields the moment you pick something already linked elsewhere, so nothing needs typing twice:
- **Booking Form** — pick a **Customer**, and if that customer already has a Firm + Unit set under Customer Master, both fill in automatically. The **Unit Total Consideration** also appears automatically once a Unit is selected, and the **Booking Amount** field is pre-filled with it as a starting suggestion (still fully editable, since a booking amount is often a partial payment).
- **Allotment Letter** — pick a **Booking**, and the Customer, Unit, and a suggested Allotment Amount all fill in automatically from that booking.
- **Lead Conversion** — pick a **Lead**, and the Customer Name fills in automatically from that lead's name.

Auto-filled dropdowns only fill in a target field if it's still empty — so if you've already picked something different on purpose, it's never overwritten. Editing an existing record also never triggers auto-fill, so your saved data is never silently changed.

### "Sold" units automatically count as Sale — everywhere

Mark a unit's Status as **"Sold"** under Projects Management → Unit Master, and its **Total Consideration** amount automatically flows into every Sale-related figure across the ERP — no separate manual entry needed anywhere:
- **Booking Form** shows the linked unit's Total Consideration right next to the Booking Amount, so it's clear what the unit's full price is versus what's been collected so far as a booking.
- **Accounting & Finance → Sale, Capital & Loan Summary** — the Total Sale Amount column combines any manual Sale Amount entries with the Total Consideration of every Sold unit for that firm.
- **Budget & Cost Estimate → Sales Budget vs Actual** — "Actual Sales" is the live total of Sold units' Total Consideration for that firm, compared against your Sales Target.
- **Budget & Cost Estimate → Project Dashboard** — "Total Sales" uses the same Sold-unit total, so Gross Profit stays consistent with the rest of the system.

This means Unit Master is the single source of truth for Sale value — updating a unit's Total Consideration or its Status updates every one of these views automatically and immediately.

### Firm → Project → Wing → Floor → Unit hierarchy

Projects Management now models a two-level organisation: a **Firm** (e.g. a company or entity under the Mundkar Realty group) can run multiple **Projects** (previously called "Tower"), each with Wings, Floors, and Units underneath. Every "Firm" dropdown across the app (Leads, Customers, Bookings, Payments, Construction, Procurement, RERA, Budget, etc.) refers to the Firm Master; every "Project" dropdown refers to what's set up under Project Master.

### Role-based dashboards

The Dashboard homepage now shows a different set of KPIs and panels depending on who's signed in:
- **Chairman / Owner, Director, Admin** — see the full dashboard (every KPI and chart).
- **Sales Manager / Sales Executive** — see Leads, Bookings, and Inventory-focused widgets.
- **Accountant** — sees Revenue, Collections, and Pending Payments.
- **Site Engineer** — sees Construction Progress and recent DPR entries.
- **Purchase Manager** — sees recent Purchase Orders.
- **HR Manager** — sees employee counts and recent leave requests.
- **Project Manager** — sees Inventory, Construction, and Leads together.
- **Customer** — sees a simple Pending Payments + Receipts view.

Any role not listed above still sees the full dashboard by default. This only changes what's shown on the Dashboard home page — sidebar module access is still controlled separately under **Settings → Permissions**.

### Who can edit or delete records

Only the **Chairman / Owner** and **Director** roles can edit or delete any record anywhere in the ERP. Every other role (Sales Executive, Site Engineer, Accountant, etc.) can still **add new entries** in any module they have access to, but the Edit and Delete buttons are hidden for them, and attempting to trigger them directly is blocked with a message. This keeps a clean, tamper-proof history — once entered, only the two most senior roles can correct or remove a record.

### Viewing full record details

Every table row has a **👁 View** button (alongside Export CSV at the top of the table) that opens a clean, read-only popup showing every field of that record in full — useful for anyone without Edit/Delete rights, and for seeing long notes or remarks that get shortened in the table itself.

### Filtering by Status before exporting

Any table with a Status field (Leads, Bookings, Payments, Inventory views, etc.) now shows a **Status dropdown** next to the search box — pick "Sold", "Available", "Blocked", or any other status, and both the on-screen table and the **Export CSV** button only show/export matching records. Combine it with the search box for very specific exports (e.g. only "Sold" units in a particular tower). Leave it on "All Status" to see/export everything as before.

### Dashboard department summaries

Alongside the KPI cards, the Dashboard now shows separate, firm-wise summary tables for each department, so you can see everything at a glance without opening each module:
- **Booking Summary** — bookings count, total value, and conversions, per Firm.
- **Site / Construction Summary** — DPR entry count, average construction progress, and pending work orders, per Firm.
- **Accounts Summary** — total collected and total outstanding, per Firm.

Chairman/Owner, Director and Admin see all three; other roles see the ones most relevant to them (e.g. Accountant sees Accounts Summary, Site Engineer sees Site Summary, Sales roles see Booking Summary) as part of their role-based dashboard described above.

## 5. How data connects (relational fields)

Many forms include dropdowns that pull from other modules instead of free text, so your data stays consistent:
- A **Site Visit** links to a **Lead** and a **Unit**
- A **Booking** links to a **Customer** and a **Unit**
- **Payments, Demand Letters and Agreements** link to a **Booking**
- **Units** link to a **Firm / Project / Floor**

If a dropdown shows *"No records found"*, it just means you haven't added any records in that related module yet — add the parent record first (e.g. add a Firm before adding a Project).

### Cascading dropdowns (no more mixed-up lists)

Several dropdowns now automatically filter based on a sibling field in the same form, so you're never shown irrelevant options:
- **Unit Master** — pick a **Firm** first, and the **Project** dropdown only shows Projects belonging to that Firm; pick a Project, and the **Floor** dropdown only shows Floors belonging to that Project.
- **Floor Master** — pick a **Project**, and the **Wing** dropdown only shows Wings belonging to that Project.
- **Customer Master, Booking Form, Site Visit, Lead Conversion** — pick a **Firm**, and the **Unit** dropdown only shows units belonging to that Firm.

Until the parent field is chosen, the dependent dropdown shows "— Select [parent] first —" instead of an empty or overwhelming list. This means, for example, if Project A has floors 1–12 and Project B has floors 1–7, selecting Project B's floor dropdown will only ever show 1–7 — never a combined, repeating list from every project at once.

## 6. Where your data lives

All records are stored in **Cloud Firestore** (Google's cloud database), inside your own Firebase project — not on any device's local storage. That means:
- Any record anyone on your team adds, edits, or deletes syncs **live** to everyone else's screen within a second or two.
- Data survives clearing your browser, switching devices, or reinstalling — it lives in the cloud, not the browser.
- Security is enforced by **Firestore Security Rules** (`allow read, write: if request.auth != null;`), meaning only people who successfully signed in through Firebase Authentication can read or write any data. Nobody outside your team can access it, even if they find the web link.
- Because everything goes over the network, an internet connection is required to use the ERP (unlike a purely offline local-storage build).
- File attachments in Document Management are capped at roughly **650 KB per file**, to comfortably fit Firestore's 1 MB per-document limit. Larger files can still be logged by name (without the attachment) as a paper-trail entry. For frequent large-file storage (drawings, RERA PDFs, etc.), consider adding **Firebase Storage** as a next step — a developer can wire this in alongside the current Firestore setup.
- **Regular exports are still recommended** — every table has an "Export CSV" button for offline backups.

### Firebase project setup (already done for this workspace)
This build is already wired to a specific Firebase project (`mundkar-group`) using its config keys inside `script.js`. To add a new team member:
1. Go to the **Firebase console → Authentication → Users → Add user**
2. Enter their email and set a password
3. Share that email/password with them — they can now sign in and will be asked for their name and role on first login

To remove someone's access, delete or disable their user in the same **Authentication → Users** screen — this takes effect immediately.

Sidebar visibility per role is still controlled from inside the ERP itself, under **Settings → Permissions** — this decides what a signed-in person *sees*, while Firebase Authentication decides *who can sign in at all*.

### Note on Roles vs. Firebase Authentication
Firebase Authentication only manages **email + password** — it has no concept of "Role" (Site Engineer, Accountant, etc.). The Role is chosen by each person on their **first login** inside the ERP itself, and is then remembered permanently against their account.

If someone selects the wrong role by mistake on their first login, the **Chairman / Owner** can correct it any time under **Settings → Team Members** — a list of everyone who has ever signed in, with an editable Name and Role for each person. Only the Chairman / Owner sees this page; everyone else only sees Notification Settings under Settings.

## 7. Dark / Light mode

Use the 🌙 / ☀️ icon in the top bar to switch themes. Your preference is remembered on this device.

## 7a. Company logo

Your real Mundkar Realty logo is already built into this ERP as two files:
- `icon-logo.png` — just the gold-and-blue "M" emblem, used as the small badge in the sidebar
- `full-logo.png` — the complete logo with "MUNDKAR REALTY" text, shown prominently on the sign-in screen

Both are transparent PNGs and are already wired into `index.html`. If either file is ever accidentally deleted or left out when copying the app to a new folder, the app automatically falls back to showing "MR" as plain text instead of breaking.

**Keep `icon-logo.png` and `full-logo.png` in the same folder as `index.html`, `styles.css`, and `script.js`** — all ten files (see Section 1) travel together.

To replace the logo with a different or updated version later, just overwrite these two PNG files with new images of the same names.

## 7b. Installing as an app (mobile &amp; desktop)

This ERP can be installed like a real app, so it opens with its own icon and no browser address bar:

- **On a phone (Android/Chrome or iOS/Safari):** open the ERP's link, then use the browser menu → **"Add to Home Screen"** (or Chrome may prompt "Install app" automatically). An app icon appears on the home screen, and opening it launches the ERP full-screen.
- **On a laptop/desktop (Chrome/Edge):** open the link, then click the **install icon (⊕)** in the address bar, or the browser menu → **"Install Mundkar Realty..."**. It then opens in its own app window, pinned to the taskbar/dock like any other app.

This is powered by `manifest.json`, `sw.js`, and the `icon-192.png` / `icon-512.png` files included with the app — keep all of these in the same folder as the rest.

## 7c. Working with a weak or no internet connection

Because business data now lives in Firestore (see Section 6), a connection is normally needed. Two things soften this for staff working on-site with patchy network (e.g. a Site Engineer filing a DPR from a construction site):

- **Firestore offline persistence** is enabled — any screen a person has already opened stays visible even if the connection drops, and any new entry they save while offline is queued locally and **automatically uploaded the moment their connection returns** — no data is lost, and no manual re-submission is needed.
- **A status badge** in the top bar shows **"Live &amp; Shared"** in green when connected, and switches to **"Offline — will sync later"** in orange the moment the connection drops, so people always know which mode they're in.

Note: the very first sign-in on a device still requires an internet connection (to check the email/password against Firebase). After that first successful login, the app shell itself (screens, forms, styling) is cached by the service worker and loads instantly even offline.

## 8. Responsive design

- **Desktop**: full sidebar + content layout
- **Tablet**: sidebar collapses behind a menu button, content reflows to fewer columns
- **Mobile**: a proper app-style experience —
  - A **bottom tab bar** (Home, Leads, Bookings, Payments, Menu) for one-tap access to the most-used sections, just like a native mobile app.
  - Off-canvas sidebar drawer for everything else, opened via the "Menu" tab or the top-left menu icon.
  - Single-column forms and KPI grid, larger touch-friendly buttons, and safe-area padding so nothing sits under a phone's notch or home-indicator bar.
  - Works great both as a normal mobile browser tab and installed as an app (see Section 7b) — the bottom tab bar and sidebar both remain available either way.

## 9. Customizing further

- **Company Settings** — set your registered address, phone, email, GSTIN and default RERA number; these are meant to appear on generated documents/reports.
- **User Roles** — add roles beyond the default 11 (e.g. "Legal Advisor").
- **Permissions** — a checkbox matrix controlling exactly which modules each role can access from the sidebar. Dashboard and Settings are always visible to everyone.
- **Notification Settings** — toggles for email/SMS/payment reminder/lead alert preferences (informational in this local build; wire these to a real email/SMS provider if you extend it with a backend).

## 10. Extending this ERP

The whole app is driven by a single configuration array called `NAV` near the top of `script.js`. Each module/section is just a list of fields (name, label, type, and whether it's required or a dropdown referencing another module). Every section's records live in their own Firestore collection (named after the module+section, e.g. `leads__newlead`), synced live via `onSnapshot` into an in-memory cache that the rendering code reads from `getData(key)`. To add a new field to any form:

```js
f("newFieldName", "New Field Label", "text"),
```

Supported field types: `text`, `tel`, `email`, `number`, `date`, `textarea`, `select` (with a static `options` array), `select-ref` (a dropdown populated from another module's records via `ref` + `refLabel`), and `file` (small attachments, stored as base64).

Because the form, the table, search, CSV export and the record editor are all generated automatically from this configuration, adding a field or an entirely new section only requires editing the `NAV` array — no other code changes needed.

---

Built for **Mundkar Realty** — ready for real bookings, real customers, and real business data from day one.
