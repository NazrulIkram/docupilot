---
sidebar_label: "Quickstart with Hasura Cloud"
sidebar_position: 2
---

# Quickstart with Hasura Cloud

**Available on:** Cloud Free, Cloud Professional, Cloud Enterprise

## Introduction
Hasura Cloud works with a wide variety of databases. If you’re just starting out, you can try our free Neon Postgres database.

---

## Step 1: Create an Account
1. Navigate to [cloud.hasura.io](https://cloud.hasura.io)
2. Create a Hasura Cloud account.
3. Click **Launch Console** to open the Hasura Console.

---

## Step 2: Create a Project
- On first login, an initial project is created.
- Choose AWS or GCP as the hosting provider.
- Click **Create Free Project**.

---

## Step 3: Connect a Database
- Choose **Create New Database** or **Connect Existing Database**.
- For a quick try, click **Connect Neon Database**.

---

## Step 4: Try it Out
Create a `profiles` table:
```sql
profiles (
  id SERIAL PRIMARY KEY,
  name TEXT
)
