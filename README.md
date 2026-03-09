# HUD Section 8 PBRA Certifications Dashboard

A certification management dashboard for HUD Section 8 Project-Based Rental Assistance (PBRA) properties. Built with React, TypeScript, Tailwind CSS, and shadcn/ui.

## Features

- **TTP/HAP Calculation Engine** — Full Total Tenant Payment and Housing Assistance Payment calculation per HUD Handbook 4350.3
- **TRACS Integration Panel** — Track MAT10/MAT30 submission status, error codes, and resubmission workflow
- **EIV Monitoring** — Enterprise Income Verification tracking with discrepancy resolution
- **HUD Form Management** — HUD-50059, 50059-A, 9887, 9887-A, 52670, 52670-A generation and tracking
- **Compliance Review Queue** — Multi-reviewer workflow with field-level audit trail
- **Anomaly Detection** — AI-assisted identification of EIV discrepancies, calculation errors, and compliance risks
- **Prior Certification Comparison** — Year-over-year TTP/HAP trend analysis

## Tech Stack

- React 18 + TypeScript
- Vite
- Tailwind CSS + shadcn/ui
- Recharts for data visualization
- React Router for navigation

## Getting Started

```bash
npm install
npm run dev
```

## Based on

Forked from the LIHTC recertification dashboard (sharp-view-match), adapted for HUD Section 8 PBRA compliance requirements.
