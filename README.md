# LabSafe HIRARC: IT Workplace HIRARC Risk Assessment Tool

Prototype for **BIK20703 Assignment 2, Part B, Option 3**. Group 4.
Built with Next.js (App Router), as an installable PWA, in a light low-poly style.

## Run it

```powershell
npm install
npm run dev
```

Open http://localhost:3000.

The service worker only runs in a production build. To test install and offline mode, run:

```powershell
npm run build
npm start
```

## What it does

| Page | Purpose |
|---|---|
| Dashboard `/` | Live risk matrix (initial vs after controls), items needing attention, risk reduction, QR code for anonymous reports |
| New assessment `/assess` | 4-step HIRARC: identify → assess (L × S) → control (hierarchy) → law & ethics check |
| Register `/register` | All hazards, with search and filters |
| Hazard `/hazard?id=` | Details, mark controls done or deferred, HSE approve or return, audit trail |
| Worksheet `/worksheet` | DOSH-style HIRARC worksheet; print to PDF or export to Excel (CSV) |
| Report hazard `/report` | Anonymous QR form for students and staff |
| Guide `/guide` | Rating scales, risk matrix, hierarchy of controls, legal vs guidance, ethics mapping |

Use **Acting as** in the header to switch roles (Technical staff, Safety officer (HSE), Lab manager, Student).
Only the Safety officer (HSE) can approve an assessment.

## Ethics rules built in

- **Privacy (SE Code 3.12):** reports are anonymous. Emails and IC, phone and matric numbers are blocked. Only roles are stored, not names.
- **Judgment (4):** the tool never sets ratings. Each rating needs a written justification.
- **Public (1.03, 1.04):** a residual High risk cannot be approved. A deferred control must give a reason and withdraws any earlier approval.
- **Management (5):** every control has an owning role and a due date. A person (HSE) verifies every assessment. There is a full audit trail.

All data is kept in the browser's `localStorage` on the device. Use **Reset demo data** on the Register page to restore the case-study data.

## Deploy (shareable link)

Push this folder to GitHub, then import it at vercel.com. That gives you a free `https://…vercel.app` link for Appendix B.
