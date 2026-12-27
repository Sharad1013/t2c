---
doc_id: t2c-admins
audience: admin
title: Trash2Cash Admin Playbook
version: 1.0
last_updated: 2026-12-11
---

# Trash2Cash Admin Playbook

This playbook is for Trash2Cash administrators. It covers the Admin Dashboard and how to manage users, inspectors, pickups, the EcoStore and resale listings. It also lists the platform rules admins need when answering questions.

Admins can also read the household guide and the inspector handbook for the user-facing details of each flow.

## The admin role

An admin is a platform operator with full management access.

- Admin accounts can't be created through sign-up. A user becomes an admin when their account's role is set to "admin" in the database.
- Admins log in from the normal login page and land on the **Admin Dashboard** (navigation shows "Admin Portal").
- Every admin page and admin action requires an admin login. Other users get "Forbidden: admins only".
- Admins **cannot purchase** EcoStore products ("Admins cannot purchase products.").
- Admins can browse the EcoStore and the Resale Store like other users, and they get an extra **Admin Review Panel** tab in the Resale Store.

## Admin Dashboard overview

The Admin Dashboard has five sections:

1. **Users**: all registered household users.
2. **Inspectors**: inspector applications and status changes.
3. **Pickups**: all pickups, with filters.
4. **EcoStore**: the product catalog.
5. **Resale Store**: review and publish user resale listings.

## Managing users

The **Users** section lists every account with name, email, role, join date, state, pincode and TrashCoins balance.

**Deleting a user**
1. Click **Delete** on the user's row.
2. Confirm in the "Delete user?" window. Deletion is **permanent and can't be undone**.

Rules:
- **Admin accounts can't be deleted** from the panel ("Unauthorized to delete an admin.").
- Deleting a user removes their account only. Their past pickups and resale listings stay in the database.

## Managing inspectors

The **Inspectors** section lists inspector applications. Each row shows name, contact, location (city and pincode), vehicle, join date and status.

**Filters:** All, Pending, Under Review, Approved, Rejected, Suspended.

**Changing an inspector's status:** use the **Update status** dropdown on the row. You can set:

| Status | Effect for the inspector |
|---|---|
| **Under Review** | Shown "Our team is verifying your KYC documents. This usually takes 1–2 business days." |
| **Approved** | Can go online, see nearby pickup requests and accept pickups. The approval time is recorded. |
| **Rejected** | Can't go online. Shown "Your application was not approved. Please contact support." |
| **Suspended** | Can't go online. Shown "Your account is temporarily suspended." |

The review time is recorded on every status change. A new application always starts as **Pending**, and you can't set an inspector back to Pending from the panel.

**What to check before approving:** the application includes KYC (Aadhaar and/or PAN, with uploaded images), vehicle details (type, registration number, RC image) and payout details. Only the last 4 digits of Aadhaar are stored.

[TODO: add your verification checklist, e.g. ID photo matches profile photo, RC matches the vehicle number, and the age requirement]

The rejection reason isn't captured from the panel yet, so tell rejected inspectors the reason through support. [TODO: decide the process]

## Monitoring pickups

The **Pickups** section lists pickups with their ID, city, pincode, state, status and creation date.

**Filters** (they can be combined):
- **Status**: All, Pending, Assigned, Picked Up, Cancelled, Delivered.
- **State**: any Indian state.
- **Inspector**: pickups handled by a specific inspector.

This section is read-only. Admins can't reassign, cancel or edit pickups from the panel.

**Pickup lifecycle (reference)**
1. **Pending**: the household created the request. Inspectors whose profile city matches the pickup city are notified.
2. **Assigned**: an inspector accepted it (first come, first served; one active pickup per inspector).
3. **Picked Up**: the inspector's photos matched the household's photos (AI match confidence ≥ 80%) and the household's OTP was entered. The household's coins, waste recycled and CO₂ figures are updated, and the inspector's total pickups count goes up.
4. **Delivered**: the inspector's delivery photo matched the original photos (≥ 80%). The inspector's earnings and completed count are updated.

Households can cancel a pickup only within 10 seconds of creating it. The **Cancelled** status exists, but no current flow sets it.

## Managing the EcoStore

Open **EcoStore** in the Admin Dashboard to manage the product catalog.

**Creating a product:** click **Create product** and fill in:
- **Required:** name, description, brand, category, MRP and stock.
- **Optional:** sub-category, discount % (default 0), max coin % (default 50), currency (default INR).
- **Images:** at least one is required (up to 6 when creating).

Then click **Create product**.

Validation:
- MRP must be a non-negative number.
- Discount % and max coin % must each be between 0 and 100.
- Stock must be a non-negative number.

**Editing a product:** click a product card to open it. Admins can edit fields inline: name, brand, category, sub-category, rating average (0–5), rating count, stock, active/inactive, MRP, discount %, coin %, currency and description. Each change saves when you leave the field or press Enter.

You can also add more photos, but a product keeps at most 3 photos when photos are added later.

**Active / inactive:** inactive products can't be purchased.

**Deleting a product:** click **Delete product** on the card and confirm. This is permanent.

## EcoStore pricing and coin rules

- **Sale price** = MRP × (1 − discount % / 100), rounded to the nearest rupee.
- **1 TrashCoin = ₹1** in the EcoStore.
- **Max coin %** is the share of the price paid with coins. At purchase:
  - coins used = total price × max coin %, **rounded up**
  - cash to pay = total price − coins used
- A user must have the full coin amount to buy, and can't choose to use fewer coins.
- Stock is reserved atomically. If two users buy the last unit at the same time, one gets "Stock changed, please retry."
- If a user's coin balance changes during a purchase, the reserved stock is returned and they see "Coin balance changed, please retry."

Example: MRP ₹500, 10% discount, so the sale price is ₹450. With max coin % 20 and quantity 2, the total is ₹900, coins used are 180 and cash to pay is ₹720.

## Reviewing resale listings

Household users list pre-loved items **For Sale** or **For Rent**. Every listing starts as **Pending Review** and becomes visible to others only after an admin makes it live.

Open **Resale Store** in the Admin Dashboard (or the **Admin Review Panel** tab in the Resale Store).

**Filters:**
- Status: All, Pending Review (with a count badge), Live in Store, Rejected, Sold, Expired.
- Listing type: sale or rent.
- Search by item name, brand or seller name/email.

**What you see on each listing:**
- photos, name, brand, stock and listing type
- the seller's name, email and phone
- the location (coordinates and optional address)
- the AI analysis: detected category, confidence, description and estimated TrashCoins

Use the AI analysis as a guide when setting a price.

**Making a listing live** (Review & Activate → **Make Live / Activate**):
1. Set the **resale price in ₹** (required, must be greater than 0).
2. Set **Live From** and **Live Till** dates. They default to today and 30 days from today, and Live Till must be after Live From.
3. Optionally adjust stock, name and brand.
4. Click **Approve & Make Live**.

The listing then appears in the Resale Store for users and inspectors, and the system records which admin verified it and when.

**Rejecting a listing** (**Reject Listing**):
1. Enter a **rejection reason** (required), for example "Item photos are blurry" or "Duplicate listing".
2. Click **Confirm Rejection**.

The seller sees the reason on their listing.

**Other statuses** (**Other Statuses & Danger**):
- **Mark as Sold**: the item has been sold.
- **Mark as Expired**: end the listing.
- **Reset to Pending Review**: send it back to the review queue.
- **Delete Product Permanently**: removes the listing completely and can't be undone.

**Automatic expiry:** a live listing is hidden from the store once its Live Till date passes, even if its status is still "Live in Store".

**Buying and renting:** there's no in-app checkout for resale items. Buyers contact the seller directly using the contact details on the listing.

## Platform rules reference

**TrashCoins for pickups** (credited when a pickup becomes Picked Up). The total is the sum of the selected categories:

| Category | Coins |
|---|---|
| Plastic | 15 |
| Paper & Cardboard | 12 |
| Metal | 20 |
| Glass | 10 |
| Organic | 8 |
| Mixed Dry Waste | 10 |

**Impact figures:**
- Waste recycled = the AI-estimated weight, or 2.5 kg if there's no estimate.
- CO₂ saved = 1.2 × kg recycled.

**Inspector payout:** ₹10 base + ₹5 per AI-estimated kg, added when a pickup is Delivered.

**Resale coin estimates:** shown for reference only and never credited automatically:

| Category | Estimated coins |
|---|---|
| Electronics | 50 |
| Appliances | 45 |
| Furniture | 40 |
| Clothing | 15 |
| Toys | 12 |
| Books | 10 |
| Other | 20 |

**Streaks:** daily login streaks counted in IST. They don't give coin bonuses yet.

**Accounts:** an email can belong to either a household account or an inspector account, not both. Phone numbers must be unique across household accounts.

## How AI is used on the platform

Trash2Cash uses Google Gemini at three points:

1. **Pickup request**: analyzes the household's photos to estimate waste type, weight (0.1–50 kg), confidence, recyclability and a description. If the AI fails, the pickup is still created without an analysis.
2. **Pickup and delivery verification**: compares the inspector's photos with the household's original photos. It passes only if the AI says they match with at least 80% confidence. If the AI service fails, the inspector is asked to try again.
3. **Resale listing**: estimates the item's category, fair second-hand value in ₹, confidence and a description.

AI results are estimates. Admins should treat them as decision support, not final truth.

## Admin FAQ

**How do I approve a new inspector?**
Dashboard → Inspectors → filter **Pending** → use **Update status** on their row → **Approved**.

**Why is a user's listing not visible in the store?**
It's probably still Pending Review, was rejected, or is past its Live Till date. Check its status in the Resale Store admin section.

**Can I give a user TrashCoins manually?**
Not from the admin panel.

**Can I cancel or reassign a pickup?**
Not from the admin panel. The Pickups section is read-only.

**Can I delete another admin?**
No. Admin accounts can't be deleted from the panel.

**Who handles payouts to inspectors?**
[TODO: describe the payout process and schedule]
