---
doc_id: t2c-inspectors
audience: inspector
title: Trash2Cash Inspector Handbook
version: 1.0
last_updated: 2026-12-11
---

# Trash2Cash Inspector Handbook

This handbook is for Trash2Cash inspectors, the verified pickup agents who collect recyclable waste from households. It covers applying, approval, receiving and accepting pickups, photo and OTP verification, delivery, earnings and your profile.

## What an inspector does

An inspector collects recyclable waste from households in their city and delivers it for processing. For each pickup you:

1. accept a nearby pickup request
2. go to the household's address
3. photograph the waste so the app can verify it matches the household's photos
4. enter the household's 6-digit OTP to confirm the pickup
5. deliver the waste and verify it again with photos

You earn money for every delivered pickup.

## Applying to become an inspector

Open **Be an Inspector** (or **Register as an Inspector**) and complete the application.

**Personal details**
- Full name, phone number, date of birth, email and password (at least 6 characters).
- Profile photo (optional).
- Your email must be unique. An email already used for a household account cannot be used for an inspector account.

**Address**
- Street/area, city, state and a 6-digit pincode.
- Your **city** decides which pickup requests you receive, so enter it accurately.
- Serviceable pincodes (optional, comma-separated).

**KYC verification**
- You must provide **at least one** of: Aadhaar number (12 digits) or PAN number (10 characters).
- You can upload images of the Aadhaar front, Aadhaar back and PAN card.
- For your privacy, only the last 4 digits of your Aadhaar are stored, shown as XXXX-XXXX-1234.

**Vehicle details**
- Vehicle type (required): Bike / Scooter, Cycle, Mini Van, Auto Rickshaw or Pickup Truck.
- Vehicle name/model, registration number and RC book image (optional).

**Payout details**
- Account holder name, account number, IFSC code and/or UPI ID.

Click **Submit Inspector Application**. Your account is created with status **Pending Review**.

## Application statuses

| Status | What it means |
|---|---|
| **Pending Review** | Your application is submitted and awaiting review. |
| **Under Review** | The team is verifying your KYC documents. This usually takes 1–2 business days. |
| **Approved** | You can go online and accept pickups. |
| **Rejected** | Your application was not approved. Contact support for details. |
| **Suspended** | Your account is temporarily suspended. Contact support to resolve it. |

Your current status and its message are shown at the top of your Inspector Dashboard. You can log in while your application is pending, but you can't go online or accept pickups until you're approved.

## Logging in

Log in with the email and password you used to apply. You are taken to the **Inspector Portal** (Inspector Dashboard). Your login stays active for 1 day.

Common errors:

- **"No inspector found with this email."** No inspector account exists with that email.
- **"Incorrect password."** The password is wrong.

## Your Inspector Dashboard

The dashboard shows:

- **Status banner**: your approval status.
- **Stats**: Total Pickups (with completed count), Total Earnings, Rating, and your Vehicle.
- **Availability**: an Online/Offline switch.
- **Nearby Pickup Requests**: new requests in your city.
- **Current Pickup**: a pickup you've accepted but not yet collected.
- **Ongoing Pickup**: a pickup you've collected and are taking for delivery ("In transit").
- **Pickup History**: your 3 most recent finished pickups.
- **Your Profile summary**: email, phone, service area, KYC, vehicle and payout status.

## Going online and offline

Use the **Availability** switch to go **Online** when you're ready to work and **Offline** when you're done. Only **approved** inspectors can go online. If you're not approved yet, the switch is disabled.

## Nearby pickup requests and notifications

When a household in **your city** requests a pickup, you get a notification. The city is matched against the city in your profile address, so spell it the same way households do (for example "Bangalore").

- The **bell icon** in the top bar shows new notifications. It refreshes every 30 seconds.
- Open the bell to see notifications. Mark one as read with the check mark, or use **Mark all read**. Click **View more** to see older ones.
- The **Nearby Pickup Requests** card shows up to 3 of the latest unread requests, with the waste types, address and time registered.
- Click **Remove from view** (✕) to hide a request from the card for now. It doesn't reject the pickup.
- Nearby requests appear only after your account is approved.

## Accepting a pickup

Click **Accept Pickup** on a nearby request.

- Pickups are **first come, first served**. If another inspector accepted it first, you'll see "Pickup already assigned".
- You can have **only one active pickup at a time**. If you try to accept another, you'll see "You already have an active pickup. Complete it first."
- Once accepted, the pickup moves to **Current Pickup**, and the household sees the status **Inspector Assigned**.

## Confirming a pickup at the household

At the household's address, click **Confirm Pickup** on your Current Pickup. Confirmation has two steps.

**Step 1: verify photos**
1. Take up to 3 clear photos of the waste at the location.
2. Click **Verify Photos**. Gemini AI compares your photos with the photos the household uploaded when requesting the pickup.
3. The photos pass only if the AI decides they show the same waste with **at least 80% match confidence**.
4. If they don't match, you'll see the AI's reason and confidence. Retake clearer photos and try again.

Photo tips: show the whole pile or bag, use good light, and try to capture a similar angle to the household's photos.

**Step 2: enter the OTP**
1. After the photos match, ask the household for their **6-digit Pickup OTP**. It's shown on their dashboard.
2. Enter it and click **Confirm Pickup**.
3. If the OTP is wrong, you'll see "Invalid OTP." Ask the household to check their dashboard.

You can't enter the OTP before the photos are verified ("Verify the pickup photo first.").

When the pickup is confirmed:

- its status becomes **Picked Up**
- the household receives their TrashCoins
- your **Total Pickups** count increases by 1
- it moves to **Ongoing Pickup** ("In transit")

## Delivering the waste

At the processing/delivery location, open your **Ongoing Pickup** and click **At the location - Complete Delivery**.

1. Take a photo of the waste.
2. Click **Submit & Verify**. The AI compares it with the household's original photos, and again needs at least 80% match confidence.
3. If it matches, the pickup is marked **Delivered** and your earnings are added.
4. If it doesn't match, you'll see the reason. Try again with a clearer photo.

You can only deliver a pickup that is in **Picked Up** status and assigned to you.

## Earnings

You earn for every **delivered** pickup:

**Payout = ₹10 base + ₹5 per kg**

The weight is the AI's estimate from the household's photos. If the pickup has no AI weight estimate, you get the ₹10 base only.

Example: a pickup estimated at 4 kg pays ₹10 + (4 × ₹5) = ₹30.

Earnings are added to **Total Earnings** on your dashboard when the delivery is verified. Your **completed pickups** count increases at the same time.

[TODO: add the payout schedule, i.e. when and how earnings are transferred to your bank account or UPI]

## Rating

Your dashboard shows a Rating and a number of reviews. Households can't rate inspectors yet, so this shows 0 for now.

## Your profile

Open your name in the top bar to go to **Inspector Profile**. You can update:

- full name and phone number
- profile photo
- address (street, city, state, pincode). Remember that your city decides which requests you receive.
- vehicle type, vehicle name/model and registration number
- payout details: account holder name, account number, IFSC code, UPI ID

Only the fields you change are updated. **KYC documents cannot be changed from your profile**; contact support. Your email can't be changed from the profile.

## Using the EcoStore and Resale Store as an inspector

Inspectors can **browse** the EcoStore and the Resale Store. Buying EcoStore products with TrashCoins and listing items for resale are only available to household user accounts. Inspectors don't earn TrashCoins.

## Troubleshooting

**"Could not verify the image right now. Try again."**
The AI service is temporarily unavailable. Wait a moment and try again.

**"Image doesn't match the original pickup."**
Your photos didn't reach 80% match confidence. Retake clearer photos showing the same waste, then retry.

**"No original image on file to compare against."**
The household didn't upload photos with this pickup, so photo verification can't be done. Contact support.

**"Pickup not found."**
The pickup isn't assigned to you or isn't in the right status for this step (for example, it was already picked up).

**"Your account must be approved before you can go online."**
Wait for your application to be approved.

**I'm not getting any pickup requests.**
Check that you're approved and that your profile city matches your area's spelling. New requests come only from households in the same city.

**Who do I contact for help?**
PHONE: +91-8105801491
EMAIL ADDRESS: sharadsinha8789@gmail.com
