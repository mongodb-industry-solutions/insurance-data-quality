# Migration Data Quality: Migrate an Acquired Policy Block Without Trusting Bad Data

An insurer acquires a book of life-insurance policies as a spreadsheet exported from a legacy system. This demo loads that spreadsheet into MongoDB, keeps the good rows live, quarantines the bad ones with a plain-language reason, and puts a person in control of the fix. The backend is a Python [FastAPI](https://fastapi.tiangolo.com/) service managed with uv, and the frontend is a Next.js app.

## Table of Contents

- [Migration Data Quality: Migrate an Acquired Policy Block Without Trusting Bad Data](#migration-data-quality-migrate-an-acquired-policy-block-without-trusting-bad-data)
  - [Table of Contents](#table-of-contents)
  - [Features](#features)
  - [Prerequisites](#prerequisites)
  - [Getting Started](#getting-started)
    - [Create a New Repository](#create-a-new-repository)
    - [GitHub Desktop Setup](#github-desktop-setup)
    - [Backend Setup](#backend-setup)
  - [DEMO README](#demo-readme)

## Features

- **Ingestion with a safety net:** reads the legacy spreadsheet row by row, maps each flat row to a nested policy document and loads it. Nothing is silently dropped.
- **Schema validation as the gate:** MongoDB itself decides which documents are allowed into the live `policies` collection.
- **Quarantine:** rows that cannot be mapped, or that MongoDB rejects, are stored exactly as received, with the reason, the source row and a review status.
- **Fix and release:** a reviewer edits the problem fields of a quarantined row, and it is re-checked against the same rules and released to live if it passes.
- **Editable rules:** the Data Model tab shows the validation rules and lets you edit them. Each change is recorded as a numbered schema version.
- **Audit trail:** every edit and re-check is recorded against the person who made it (chosen in the demo profile switcher), with the old and new value.
- **Safe to repeat:** policies are saved by policy ID, so loading the same file again updates rather than duplicates, and reviews already started are kept.
- Python backend with a RESTful API powered by [FastAPI](https://fastapi.tiangolo.com/)
- Next.js frontend for a responsive user interface
- Dependency management with uv ([More info](https://docs.astral.sh/uv/))

## Prerequisites

Before you begin, ensure you have met the following requirements:

- Python >=3.13,<3.14 - If you are Mac user, you can install Python 3.13 using this [link](https://www.python.org/downloads/).
- Node.js 22 or higher
- uv (install via [uv's official documentation](https://docs.astral.sh/uv/getting-started/installation/))
- A [MongoDB Atlas](https://www.mongodb.com/atlas/database) cluster and its connection string. The demo needs a database with a `policies` collection that has schema validation set (see [Backend Setup](#backend-setup)) and a `quarantine` collection.

## Getting Started

Follow these steps to set up the project locally.

### Create a New Repository

This demo lives in the `mongodb-industry-solutions` GitHub organization, in the `insurance-data-quality` repository.

1. Navigate to the repository on GitHub.
2. Check the repository name follows the team naming convention: `<industry>-<project_name>-<highlighted_feature>` (use hyphens to separate words). Here the industry is `insurance` and the highlighted feature is data quality.
3. Check the visibility is set to **Internal**.
4. Do not copy the repository with "Include all branches" ticked when you fork or duplicate it, so you start from a clean history.

### GitHub Desktop Setup

1. Install GitHub Desktop if you haven't already. You can download it from [GitHub Desktop's official website](https://desktop.github.com/).
2. Open GitHub Desktop and sign in to your GitHub account.
3. Clone the repository:
   - Click on **File** > **Clone Repository**.
   - Select the repository from the list and click **Clone**.
4. Create your own branch for any change:
   - In the GitHub Desktop interface, click on the **Current Branch** dropdown.
   - Select **New Branch** and give it a descriptive name such as `feat/<what-you-change>`.
   - Click **Create Branch**.

### Backend Setup

1. Open the project in your preferred IDE (the standard for the team is Visual Studio Code).
2. Open the Terminal within Visual Studio Code.
3. Ensure you are in the root project directory where the `makefile` is located.
4. Execute the following commands:
  - uv initialization
    ````bash
    make uv_init
    ````
  - uv sync
    ````bash
    make uv_sync
    ````
5. Verify that the `.venv` folder has been generated within the `/backend` directory.
6. Create a `.env` file in the `/backend` directory with your own values. Never commit it. The backend reads these variables:
   - `MONGODB_URI`: your Atlas connection string.
   - `DATABASE`: the database the demo uses.
   - `POLICIESCOLLECTION`: the name of the live collection (for example `policies`).
   - `QUARANTINECOLLECTION`: the name of the quarantine collection (for example `quarantine`).
   - `DATABASE_NAME` and `APP_NAME`: used by the shared connector in `backend/db/mdb.py`.
   - Optional: `AUDITCOLLECTION` (defaults to `audit_trail`). The schema version history is kept in a collection called `schemas` by default.
7. Prepare the database. The backend does not create the live collection for you, so before the first run create the `policies` collection in your database with a `$jsonSchema` validator. The shape of a policy document (insured, policy and migration sections) is in `backend/data/sample/policydataModel.json`. After that, the rules can be edited from the **Data Model** tab.
8. The spreadsheet that is loaded is `backend/data/sample/acquired_block_policy_data.xlsx`, sheet `Migrated_Policies`. It is fixed on the server, so there is no upload step.

### Running Backend Locally

After setting up the backend dependencies, you can run the development server:

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Start the FastAPI development server:
   ```bash
   uv run python main.py
   ```
   (or `make backend` from the root directory)

3. The backend API will be accessible at http://127.0.0.1:8080. A `GET /` returns `{"message":"Server is running"}`.

**Note**: The backend listens on port 8080. If it is already in use, stop whatever is using it, or change the port in `backend/main.py` and set `BACKEND_URL` for the frontend to match.

### Frontend Setup

1. Navigate to the `frontend` folder.
2. Install dependencies by running:
```bash
npm install
```
3. Start the frontend development server with:
````bash
npm run dev
````
4. The frontend will now be accessible at http://localhost:3000 by default, providing a user interface. It forwards every `/api/...` request to the backend at `BACKEND_URL` (default `http://127.0.0.1:8080`), so set that variable if your backend runs elsewhere.

### Git Hooks Setup (Recommended)

This repository includes a pre-commit hook that automatically scans for secrets and credentials before each commit, preventing accidental exposure of sensitive data.

**Setup (run once after cloning):**

```bash
chmod +x setup-hooks.sh
./setup-hooks.sh
```

This configures Git to use the `.githooks` directory and enables the pre-commit security scanner.

**What it does:**

- Runs `security_check.sh` before every commit
- Scans staged files for potential secrets (API keys, passwords, tokens, etc.)
- Blocks the commit if security issues are detected

**If a commit is blocked:**

1. Review the security issues listed in the output
2. Remove or properly secure the flagged credentials
3. Re-stage your changes and commit again

**Bypass (not recommended):**

```bash
git commit --no-verify
```

### Kanopy Deployment

For deploying your demo to Kanopy (MongoDB's internal Kubernetes platform), see the [KANOPY_DEPLOYMENT_README.md](KANOPY_DEPLOYMENT_README.md) for detailed instructions on:

- Setting up Drone CI/CD pipeline
- Configuring Kubernetes secrets
- Choosing between separate pods vs multi-container deployments
- Environment variables and secrets configuration
- Resource management and troubleshooting

## DEMO README

### The use case

A legacy export is never as clean as it looks: missing dates, text where a number belongs, codes nobody recognises. Whatever you do with those rows has a cost:

- **Bad rows hide in the sheet.** Nothing in a spreadsheet stops a wrong value, so mistakes only show up later, in a report or a claim.
- **Loading blindly pollutes live data.** Once a wrong value is in the policy system, everything downstream trusts it.
- **Dropping rows loses policies.** Rejecting a row silently means a customer's policy is missing from the book, and nobody knows.

This demo shows a third way: load everything, let the database decide what is allowed in, and keep every blocked row, explained and ready for a person to fix.

### How it works

1. **Read the sheet.** The backend reads every row of the policy sheet and skips empty lines. The spreadsheet is only read, never modified.
2. **Map the row.** Each flat row becomes a nested policy document (insured, policy, migration), with money and dates converted to real types. A row that cannot be mapped goes straight to quarantine.
3. **Validate.** MongoDB checks each document against the collection's schema validation. The database, not the app, decides what is allowed in.
4. **Go live or quarantine.** Valid documents are saved to `policies`. Failures are saved to `quarantine`, untouched, with the reason.
5. **A person fixes it.** In the Quarantine tab, the reviewer sees the full record with the problem fields marked, types a corrected value and saves. The row is re-checked with the same rules and, if it passes, released to `policies`.

### The demo, tab by tab

| Tab | What it shows |
| --- | --- |
| **Overview** | The migration verdict, five headline numbers (rows read, loaded clean, quarantined, pending review, percent clean), and why rows were blocked, grouped by cause. |
| **Ingestion** | The fixed source (file, worksheet, batch date, source system) and the "Start migration load" button, with a result of new, updated, unchanged and quarantined rows. Once data has been loaded, the button is replaced by a notice: use **Reset demo** to start over. |
| **Policies** | The clean, live data: a sortable, filterable table with a read-only detail drawer for each policy. |
| **Quarantine** | Every blocked row, explained in plain language. "Manual edit" lets a reviewer fix the values and "Save and re-check" releases the row if it now passes. "Assisted fix" is a placeholder for a future assistant ("To be developed"). |
| **Data Model** | The schema validation rules every policy must pass. Start an editing session to add or change rules, review the changes, and publish them as a new schema version, either to the whole database (reset and re-ingest) or only to the quarantine. |
| **Audit Trail** | One card per row that has been worked on, showing every edit (field, old value, new value) and every re-check (passed or still blocked), with who did it and when. |
| **About** | The story behind the demo: the problem, the architecture and the migration flow. |

The header has a **profile switcher** (Ana Torres, Marcus Lee, Priya Shah). There is no real login: the chosen profile is sent as the actor with every change and appears in the Audit Trail. **Reset demo** empties the policies, the quarantine, the schema version history and the audit trail, so the demo can be run again from the start.

### Suggested presenter walkthrough

1. Open **About** to set the scene: the problem and the architecture.
2. Go to **Ingestion** and click "Start migration load". Watch the rows split into new and quarantined.
3. Open **Overview** to see the verdict and why rows were blocked.
4. Open **Policies** to show the clean data, and a policy's read-only drawer.
5. Open **Quarantine**, pick a blocked row, fix the problem field and "Save and re-check". The row moves to Policies.
6. Open **Audit Trail** to show who changed what, and when.
7. Open **Data Model** to show that the rules live in the database and can be changed and versioned.
8. Use **Reset demo** to run it again.

### Where MongoDB shines

- **One document per policy.** A flat spreadsheet row becomes a nested document with the insured, the policy and the migration details together. There are no joins to rebuild it. (`replace_one({ _id: policyId }, doc)`)
- **Rules live in the database.** Schema validation is enforced by MongoDB itself, so no path can skip the checks. The database says no, and the application explains why. (`$jsonSchema` validator, `bulk_write(ordered=False)`)
- **Bad data fits too.** A flexible schema lets the quarantine collection hold a row whatever shape the mistake has, next to the reason it failed and its review status. (`quarantine.rawRow`)
- **Safe to repeat.** Policies upsert by ID and quarantine entries upsert by source row. The review status is only set when an entry is first created, so work already done is kept. (`$setOnInsert: { review: { status } }`)
- **Exact values.** Amounts are stored as `Decimal128` and dates as real dates, so nothing is approximated or kept as text.
- **Versioned rules.** Every published change to the validation rules is recorded as a numbered document in the `schemas` collection, and documents are stamped with the schema version they passed.

### High Level Architecture

A sheet goes in, a backend checks every row, and MongoDB holds two outcomes. The UI reads and edits both.

```
Legacy spreadsheet (Excel, LEGACY_PAS)
        |  read, never modified
        v
FastAPI backend  -- read, map, load -->  policies    (live, passed validation)
        ^        -- blocked rows ------>  quarantine  (as received + reason + review status)
        |
Next.js UI  (verdict, live policies, blocked rows, fixes, rules, audit trail)
```

- **Legacy spreadsheet:** one row per policy, exported from the legacy administration system.
- **FastAPI backend:** reads the sheet row by row, maps each one to a nested policy document and writes in bulk. Rows that cannot be mapped, or that MongoDB rejects, go to quarantine with the reason.
- **`policies` collection:** documents that passed schema validation, saved by policy ID.
- **`quarantine` collection:** the original row exactly as received, why it failed, where it came from, and its review status. Fields include `sourceFile`, `sourceRow`, `rawRow`, `failure.reason`, `failure.details` and `review.status`.
- **Supporting collections:** `schemas` (the version history of the rules) and `audit_trail` (one document per row that has been worked on).
- **Next.js UI:** talks to the backend over REST, through a proxy at `/api` in the frontend.

### Tech Stack

- [MongoDB Atlas](https://www.mongodb.com/atlas/database) with schema validation (`$jsonSchema`)
- Python, [FastAPI](https://fastapi.tiangolo.com/), pymongo and openpyxl for the backend, managed with uv
- Next.js ([App Router](https://nextjs.org/docs/app)), React, Tailwind CSS and the Via design system for the frontend
- Kanopy and Drone CI for deployment

### Not built yet

- "Assisted fix" in Quarantine is a placeholder.
- Business rules that check several fields together are designed but not built. Schema validation (single-field rules) is live.
- The demo has no AI or LLM features in the user flow.

### Common errors

#### Backend

- Check that you've created a `.env` file in `/backend` with a valid connection string and the database and collection names listed in [Backend Setup](#backend-setup).
- If the Overview shows "The API is not reachable" or the header shows an "API unreachable" badge, the backend is not running or `BACKEND_URL` does not point to it.
- If a load fails with a message about a missing collection, create the `policies` collection with its `$jsonSchema` validator first.

#### Frontend

- Run `npm install` in `/frontend` before `npm run dev`.
- If the page loads but every tab is empty, check that the backend is running on port 8080, or that `BACKEND_URL` points to the right address.
