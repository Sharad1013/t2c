# Trash2Cash (T2C)

## Product and Business Document

> **"Your waste still has value."**

| | |
|---|---|
| **Founder** | Sharad |
| **Product** | A doorstep recycling platform that rewards Indian households for their waste |
| **Stage** | Working prototype, before a market pilot |
| **First target cities** | Bengaluru, Delhi NCR, Hyderabad, Pune |
| **Document date** | December 2026 |
| **Contact** | sharadsinha8789@gmail.com, +91-8105801491 |

**How to read this document.** Sections 1 to 5 cover the idea and the business. Sections 6 to 12 explain exactly how the product works. Sections 13 to 18 cover technology, money, market, risks and roadmap. Features are described as they work today. Anything not yet built is labelled **Planned**.

---

# 1. Executive summary

**The problem.** Indian households throw away material that has real value. Selling scrap takes effort, prices are unclear, and the few rupees earned rarely feel worth it. So recyclable waste gets mixed with everything else.

**The product.** Trash2Cash makes recycling as simple as booking a delivery. A household photographs its waste and requests a pickup. An inspector collects it from the door. The household earns **TrashCoins**, which reduce the price of products in our **EcoStore**. Reusable items can be sold or rented through our **Resale Store**.

**What makes it different.** Three things work together:

1. **AI-verified custody.** AI compares photos at collection and again at delivery with the household's original photos. A pickup is confirmed only when the photos match with at least 80% confidence *and* the household shares its OTP.
2. **A reward loop that stays on the platform.** Coins earned from waste are spent in our own store, which gives people a reason to return.
3. **One home for everything a household no longer needs.** Recyclables go to pickup. Usable goods go to resale or rent.

**What is built.** Three role-based applications (household, inspector, admin), the full pickup-to-delivery flow, the coin system, both stores, daily streaks, an impact dashboard, and an AI assistant called Kabir.

**What comes next.** Before a pilot, we need to connect payments and order fulfilment, tie rewards to verified weight, and complete security hardening. We then plan to start in **one locality with 100 to 500 users**.

---

# 2. The idea and why it exists

## 2.1 The founder's view

> I started Trash2Cash from a simple belief: **waste is not garbage, it is a small financial asset that nobody has made easy to use.**
>
> Indian families already think this way. We save, we look for value, we love cashback, and we grow up hearing that nothing should go to waste. Yet when it comes to recyclables, the experience is unorganised and unrewarding.
>
> I don't believe people will change their habits because an app tells them to be eco-friendly. They will change when it is convenient, when it feels rewarding, and when they can see the result. The environment benefits because the household benefits first.
>
> A homemaker should be able to turn a month of plastic and cardboard into savings on things the home needs. A student should be able to turn old items into money. A working professional should be able to do the right thing without giving up a Sunday morning.
>
> That is why I am not building just a pickup app. I am building an ecosystem where recycling, rewards, savings and reuse support each other.
>
> **— Sharad, Founder**

## 2.2 Vision

> **"Make recycling rewarding, convenient, and habit-forming for every Indian household."**

## 2.3 Goals

| Horizon | Goal |
|---|---|
| **Near term** | Prove in one locality that households come back and request pickups again |
| **Medium term** | Build a dependable city operation with apartment partnerships and recycler relationships |
| **Long term** | Become a national platform for household recycling, reuse and rewards |

## 2.4 The thinking behind the design

| Belief | How it shaped the product |
|---|---|
| Convenience comes first | Doorstep pickup, requested from a phone in a few steps |
| Rewards must feel immediate | Coins are credited the moment a pickup is confirmed |
| Trust cannot depend on goodwill | AI photo checks plus an OTP, instead of someone's word |
| Habits need reminders | Daily streaks and visible progress |
| People like to see their impact | Kilograms recycled and estimated CO₂ saved on the dashboard |
| Value should stay in the ecosystem | Coins are spent in the EcoStore |
| Reuse is better than recycling | A Resale Store for items that still have life in them |

---

# 3. The problem

**For households**

- Taking recyclables somewhere is inconvenient, and informal collection is irregular.
- Prices and weights are hard to verify.
- The reward is too small or too unclear to build a habit.

**For collectors**

- Demand is unpredictable, and time is lost searching for material.
- There is little record of completed work.

**For cities and the environment**

India generated about **1,70,339 tonnes of municipal solid waste per day** in 2021–22. About 1,56,449 tonnes were collected and 91,511 tonnes were treated or processed, according to a reply in Parliament citing the Central Pollution Control Board [1]. In other words, only a little over half of the waste generated was treated.

**Why now.** India's **Solid Waste Management Rules, 2026** came into effect on 1 April 2026. They require waste to be separated at source into four streams: wet, dry, sanitary and special care [2]. Households now have a regulatory reason to separate waste. Trash2Cash adds a personal one.

---

# 4. The solution at a glance

```
   HOUSEHOLD                 INSPECTOR                  PLATFORM
 ───────────────          ───────────────           ────────────────
 1. Photographs waste
    and requests pickup ─────────────────────────►  AI estimates type
                                                    and weight
                          2. Accepts request  ◄───  Notifies inspectors
                             and visits             in the same city
                          3. Photographs waste ──►  AI match >= 80%
 4. Shares OTP  ────────► 5. Enters OTP  ────────►  Pickup confirmed
                                                    COINS CREDITED
                          6. Delivers waste
                             and photographs ────►  AI match >= 80%
                                                    PAYOUT RECORDED
 7. Spends coins in
    the EcoStore
```

| Part of the platform | What it does |
|---|---|
| **Doorstep pickup** | Collects recyclables from home |
| **AI verification** | Estimates waste and checks photos at two points |
| **TrashCoins** | Rewards every confirmed pickup |
| **EcoStore** | Sells products partly paid for with coins |
| **Resale Store** | Lets households sell or rent out usable items |
| **Streaks and impact** | Encourage regular use and show progress |
| **Kabir, AI assistant** | Answers questions for each type of user |
| **Admin console** | Controls inspectors, products, listings and users |

---

# 5. Who it is for

| Audience | What they need | What Trash2Cash offers |
|---|---|---|
| **Working professionals and families** in apartments, villas and gated communities (mainly aged 20 to 45) | Convenience | Pickup from the door |
| **Homemakers and budget-conscious households** | Real savings | Coins that lower the price of household products |
| **Students and young people** | Small earnings, affordable goods | Rewards, resale and rentals |
| **Inspectors** (bike, scooter, cycle, auto, van or truck owners) | Flexible income | Pickup requests in their city with a transparent payout formula |

Later customer groups are apartment associations, companies with sustainability goals, and civic bodies. **(Planned)**

---

# 6. The household experience

## 6.1 Creating an account

A household registers with a name, phone number, email, password and address (street, city, state, 6-digit pincode and country). Each email and phone number can be used once. An email registered as an inspector cannot also be used for a household account.

Logins last for 1 day. Each household also receives a 6-digit **Pickup OTP**, shown on its dashboard.

## 6.2 The dashboard

![Household dashboard](images/household-dashboard.png)

*Prototype screen with test data. Newer versions also show the login streak and Resale Store.*

The dashboard shows the Pickup OTP, login streak, TrashCoins balance, total pickups, kilograms recycled, estimated CO₂ saved, and the three most recent pickups.

## 6.3 Requesting a pickup

![Schedule a pickup](images/schedule-pickup.png)

1. **Confirm the address**, taken from the household's profile.
2. **Choose waste categories.** The expected coins update instantly.
3. **Add up to 3 photos** (5 MB each). At least one photo is needed for the pickup to be verified and completed.
4. **Add a note** for the inspector, if needed.
5. **Submit.** AI analyses the photos, and inspectors in the same city are notified.

A request can be cancelled within **10 seconds** of being created.

## 6.4 What the AI reports

![AI analysis on pickup cards](images/ai-analysis.png)

For each request with photos, the AI returns the waste type, an estimated weight (between 0.1 and 50 kg), a confidence level, whether the waste looks recyclable, and a one-line description. If the AI service is unavailable, the pickup is still created, without the analysis.

## 6.5 Pickup statuses

| Status | Meaning |
|---|---|
| **Pending** | Waiting for an inspector |
| **Inspector Assigned** | An inspector has accepted |
| **Picked Up** | Photos matched, OTP confirmed, coins credited |
| **Delivered** | Delivery photos matched, inspector payout recorded |

A *Cancelled* status is reserved in the system for a fuller cancellation process. **(Planned)**

---

# 7. The inspector experience

"Inspector" is our name for a pickup partner who has applied and been reviewed.

## 7.1 Joining

Applicants provide:

- **Personal details:** name, email, phone, date of birth and an optional photo.
- **Address:** the city decides which requests they receive.
- **Identity:** an Aadhaar or PAN number, with optional document images. Only the last 4 digits of the Aadhaar number are stored as text.
- **Vehicle:** bike/scooter, cycle, mini van, auto rickshaw or pickup truck. Registration details and RC image are optional.
- **Payout details:** bank account and/or UPI ID.

An admin then moves the application through **Pending, Under Review, Approved, Rejected** or **Suspended**. Only approved inspectors can go online.

## 7.2 Doing a pickup

1. **Get notified.** Requests go to inspectors registered in the same city.
2. **Accept.** The first inspector to accept gets the job. The system prevents two inspectors from being assigned to the same pickup.
3. **Verify the waste.** The inspector takes up to 3 photos at the household. AI compares them with the originals.
4. **Enter the OTP.** This step opens only after the photos match.
5. **Deliver.** At the drop-off point, the inspector takes new photos, which are checked again.

The inspector app handles one active collection at a time.

| Photos do not match: pickup blocked | Photos match: OTP requested |
|---|---|
| ![Mismatch](images/photo-mismatch.png) | ![Match](images/photo-match-otp.png) |

![Delivery verified](images/delivery-verified.png)

*Delivery verified and payout recorded. Prototype screens with test data.*

## 7.3 The inspector dashboard

It shows approval status, an online/offline switch, nearby requests, the current and in-transit pickups, recent history, total pickups, lifetime earnings and vehicle details. A rating field is in place. Household ratings are **Planned**.

---

# 8. The trust system

Trust is the hardest part of any waste business. A household wants to know its waste was handled properly. The platform needs to know a pickup really happened. Trash2Cash uses independent checks at every handover.

| Stage | Check | What it helps prevent |
|---|---|---|
| **Request** | AI analyses the household's photos | Unclear or non-recyclable requests |
| **Collection, step 1** | AI compares inspector and household photos; 80% confidence required | Wrong or missing waste |
| **Collection, step 2** | Household's 6-digit OTP | Pickups marked complete without a visit |
| **Delivery** | AI compares delivery photos with the originals; 80% confidence required | Waste swapped or diverted on the way |

**The rule is strict.** If photos do not match, the process stops and the inspector is told that they do not match. If the AI service is down, the step waits. It is never skipped.

**Coins are credited only at confirmed collection. Inspector payouts are recorded only at verified delivery.** This keeps incentives aligned with completed work.

---

# 9. TrashCoins

**1 TrashCoin = ₹1 of value in the EcoStore.** Coins cannot be withdrawn as cash.

## 9.1 Earning coins

| Waste category | Coins |
|---|---|
| Metal | 20 |
| Plastic | 15 |
| Paper and cardboard | 12 |
| Glass | 10 |
| Mixed dry waste | 10 |
| Organic | 8 |

A pickup earns the sum of its selected categories. **Example:** plastic + paper = 15 + 12 = **27 coins**. The maximum for one pickup with all six categories is **75 coins**.

In the prototype, coins depend on **category, not weight**. This made the reward easy to understand and test. Linking rewards to verified weight is a priority before the pilot (see section 14.4).

## 9.2 Impact figures

| Measure | How it is calculated |
|---|---|
| **Waste recycled** | AI-estimated weight, or 2.5 kg when no estimate exists |
| **CO₂ saved** | 1.2 kg for every 1 kg collected |

The CO₂ factor is a simple working assumption. We plan to replace it with published factors for each material before making public or corporate claims.

## 9.3 Streaks

A daily login streak grows by 1 for each consecutive day, counted in Indian Standard Time. Missing a day restarts it at 1, but the best streak is kept. Streaks do not award coins today. Bonus rewards, badges and milestones are **Planned**.

---

# 10. EcoStore

The EcoStore is where coins become useful. It sells eco-friendly products, managed by our admin team.

![EcoStore](images/ecostore.png)

## 10.1 How pricing works

| Term | Rule |
|---|---|
| **Sale price** | MRP minus the discount, rounded to the nearest rupee |
| **Coin limit** | The share of the price paid in coins, set per product (default 50%) |
| **Coins used** | Total price × coin limit, rounded up |
| **Cash to pay** | Total price minus coins used |

**Example from the prototype:** two packs of bamboo toothbrushes at ₹399 each, with a 40% coin limit.

| | |
|---|---|
| Total price | ₹798 |
| Coins used | 320 |
| **Cash to pay** | **₹478** |

![Checkout breakdown](images/ecostore-checkout.png)

## 10.2 Purchase rules

- The buyer needs enough coins to cover the full coin portion.
- Stock and coins are both protected against simultaneous purchases. If the coin deduction fails, the reserved stock is returned.
- Admin accounts cannot buy products.

**Current status:** buying a product deducts coins and reduces stock. Online payment for the cash portion, order records and delivery tracking are **Planned** and needed before launch.

## 10.3 Why the coin limit matters

The coin limit protects the business. With a limit below 100%, every order includes a cash portion, and the limit can be set for each product according to its margin.

---

# 11. Resale Store

Not everything a household discards is waste. The Resale Store gives usable items a second life.

1. **List.** Add 1 to 4 photos, a name and a location. Choose **For Sale** or **For Rent**. Rentals are priced per hour, day or month.
2. **AI analysis.** AI identifies the category, describes the item and its visible condition, and gives a confidence level.
3. **Human review.** An admin checks the listing, sets the price and chooses the live dates (30 days by default). Rejected listings include a reason.
4. **Go live.** Other users can search and filter by type and category.
5. **Connect.** Interested users contact the seller directly by phone or email.

Listings leave the store automatically after their end date. Admins can also mark items as sold or expired.

**Categories:** electronics, furniture, clothing, appliances, books, toys and other.

Each listing also shows an indicative coin figure: electronics 50, appliances 45, furniture 40, other 20, clothing 15, toys 12, books 10. It is for reference only, and no coins are credited today.

**Planned:** in-app checkout, commission and seller payouts.

---

# 12. Admin console and AI assistant

## 12.1 Admin console

| Section | What admins can do |
|---|---|
| **Users** | View accounts; delete non-admin accounts |
| **Inspectors** | Review applications and change status |
| **Pickups** | Monitor all pickups by status, state and inspector |
| **EcoStore** | Add, edit, deactivate and remove products; set price, discount, coin limit and stock |
| **Resale Store** | Review, price, publish, reject, expire or remove listings |

## 12.2 Kabir, the AI assistant

Kabir answers questions about the platform in plain language, from any page after login.

- **Grounded answers.** Kabir answers from our own help guides and shows which section was used. It is instructed to say when it does not know.
- **Role-aware.** Households, inspectors and admins each see only the guides meant for them. The role comes from the secure login, not from the chat message.
- **Private by design.** Kabir has no access to accounts, balances or pickups. Questions are processed by Google's Gemini service.
- **Protected.** Each person can ask up to 5 questions a minute.

Kabir reduces routine support work and helps new users learn the product. People can still reach a person through the Support button.

---

# 13. Technology

## 13.1 Architecture

```
        ┌───────────────────────────────────────────────┐
        │  WEB APP: React                               │
        │  Household  |  Inspector  |  Admin  |  Kabir  │
        └───────────────────────┬───────────────────────┘
                                │  secure API (JWT)
        ┌───────────────────────▼───────────────────────┐
        │  CORE API: Node.js + Express                  │
        │  accounts, pickups, coins, stores, admin      │
        └────┬───────────┬──────────────┬──────────┬────┘
             │           │              │          │ internal key
        ┌────▼────┐ ┌────▼─────┐ ┌──────▼─────┐ ┌──▼──────────────┐
        │ MongoDB │ │Cloudinary│ │   Gemini   │ │ ASSISTANT       │
        │ data    │ │ images   │ │ photo AI   │ │ Python + FastAPI│
        └─────────┘ └──────────┘ └────────────┘ │ ChromaDB        │
                                                └─────────────────┘
```

| Layer | Technology |
|---|---|
| **Web app** | React 19, Vite, Tailwind CSS, React Router, Axios |
| **Core API** | Node.js, Express 5, Mongoose |
| **Database** | MongoDB |
| **Image storage** | Cloudinary |
| **Login and security** | JSON Web Tokens, bcrypt password hashing, role-based access |
| **Assistant service** | Python, FastAPI, LangChain, ChromaDB |

The core API has **44 endpoints** covering accounts, pickups, inspectors, notifications, both stores, administration and chat.

## 13.2 AI models in use

| Task | Model |
|---|---|
| Waste type and weight estimation | Google Gemini 3.5 Flash |
| Photo comparison at collection and delivery | Google Gemini 3.5 Flash |
| Resale item analysis | Google Gemini 3.5 Flash |
| Kabir's answers and question rewriting | Google Gemini 3.5 Flash-Lite |
| Searching the help guides | BAAI bge-small-en-v1.5 (open source, runs on our own server) |

**How Kabir finds an answer.** The question is rewritten in three ways to catch different wording. All four versions are searched within the guides allowed for that role. The most relevant sections are passed to the model, which writes a structured answer with its sources. This method is called retrieval-augmented generation (RAG).

## 13.3 Core data

| Record | Key contents |
|---|---|
| **User** | Contact details, address, role, coins, impact totals, streaks |
| **Inspector** | Profile, identity documents, vehicle, payout details, approval status, statistics |
| **Pickup** | Address, categories, three sets of photos, AI analysis, assigned inspector, status, timestamps |
| **EcoStore product** | Price, discount, coin limit, stock, images, rating |
| **Resale listing** | Images, location, sale/rent type, rental unit, price, AI analysis, review details, live dates |
| **Notification** | Recipient, message, related pickup, read status |

## 13.4 Security today

- Passwords are hashed and never returned by the system.
- Admin functions are restricted to admin accounts.
- Inspectors can verify and deliver only the pickups assigned to them.
- Sellers can delete only their own listings.
- Uploads are limited to 5 MB per file.
- The assistant service accepts requests only from our core API.

## 13.5 Hardening before the pilot

- A new OTP for every pickup.
- Encryption for payout and identity details, and private storage for identity documents.
- Stronger server-side enforcement of inspector approval and pickup limits.
- Login rate limits, monitoring, backups and an audit trail for coins.
- An independent security review and a data protection review under India's Digital Personal Data Protection Act, 2023.

---

# 14. Business model and unit economics

## 14.1 Revenue streams

| Stream | How it earns | Status |
|---|---|---|
| **Recycling margin** | Sell sorted material to recyclers for more than the cost of collecting it | Planned, core |
| **EcoStore margin** | Margin on products sold | Store built; payments planned |
| **Resale commission** | A fee on completed sales and rentals | Planned |
| **Apartment and corporate contracts** | Scheduled pickups and impact reporting | Planned |
| **Sponsored campaigns and subscriptions** | Brand partnerships and premium features | Future |

## 14.2 Direct cost of a pickup

**Inspector payout = ₹10 + ₹5 per kg**, using the AI-estimated weight.

| Weight | Inspector payout | Coins, plastic only | Total direct cost at full coin value |
|---|---|---|---|
| 2 kg | ₹20 | ₹15 | **₹35** |
| 5 kg | ₹35 | ₹15 | **₹50** |
| 10 kg | ₹60 | ₹15 | **₹75** |

The real cost of a coin can be lower than ₹1, because it is redeemed against products that carry a margin, and only when a customer also pays cash.

## 14.3 Illustration: what makes a pickup profitable

This example uses newspaper at ₹11 per kg, a household buying rate reported for a Pune scrap company in June 2025 [4]. It is an illustration, not a quoted price from one of our partners.

| Weight | Material value | Coins (₹12) + payout | Contribution |
|---|---|---|---|
| 2 kg | ₹22 | ₹32 | **−₹10** |
| 5 kg | ₹55 | ₹47 | **+₹8** |
| 10 kg | ₹110 | ₹72 | **+₹38** |
| 20 kg | ₹220 | ₹122 | **+₹98** |

*Excludes sorting, storage, onward transport, technology, support and marketing.*

**The lesson is clear: weight per visit decides profitability.** On these assumptions, a paper-only pickup covers its direct cost at about **3.7 kg**. This is why our strategy focuses on dense localities and apartment communities, where many pickups can share one trip.

## 14.4 Decisions the pilot must answer

1. **Weight-linked rewards.** A flat reward suits small pickups. For heavier ones it must compete with what cash scrap buyers pay per kilogram.
2. **Minimum pickup size**, or grouping of small pickups.
3. **Actual weighing** at the door or drop-off point, to replace AI estimates for payment.
4. **Recycler prices** for each material, agreed in advance.
5. **Coin expiry and total outstanding coins**, managed as a liability.

---

# 15. Market and competition

Organised doorstep recycling, including reward points, already exists in India. Two examples are shown here, and there are others. That shows real demand, and it means we must win on experience, trust and retention.

| Company | Model | Reported traction |
|---|---|---|
| **Goodeebag** (Hyderabad) | App-based dry waste pickup with weight-based points, redeemed for groceries and household items | About 17,400 pickups, 89 tonnes recycled and 3,500 member families (January 2024) [3] |
| **ScrapDeal** (Pune) | Doorstep scrap pickup, weighed and paid on the spot | Over 10 lakh kg recycled, more than 1.5 lakh app downloads and 500+ housing societies (June 2025) [4] |
| **Local kabadiwalas** | Informal cash purchase | The main alternative for most households |

## 15.1 How we aim to stand apart

- **Verification as a product feature.** AI photo matching at both collection and delivery, plus an OTP.
- **Recycling and reuse together.** Pickup, a reward store, resale and rentals in one account.
- **Made for repeat use.** Coins, streaks and visible impact, rather than a one-time sale of scrap.
- **AI across operations.** Estimation, verification, listing analysis and support.

These are product advantages, not yet proven market advantages. The pilot is designed to test them.

---

# 16. Where we are today

| Area | Status |
|---|---|
| Household, inspector and admin applications | **Built** |
| Pickup request to verified delivery | **Built** |
| AI waste analysis and photo verification | **Built** |
| TrashCoins, streaks and impact dashboard | **Built** |
| EcoStore catalogue and coin redemption | **Built** |
| Resale and rental listings with admin review | **Built** |
| Kabir, AI assistant | **Built** |
| Online payments, orders and delivery | Planned |
| Inspector payouts to bank or UPI | Planned |
| Weight-linked rewards and weighing | Planned |
| Distance-based matching and live tracking | Planned |
| Household notifications and inspector ratings | Planned |
| Mobile app | Planned |
| Recycler and apartment partnerships | Planned |

**Development history:** work began in June 2026. The core pickup flow was completed by August, AI verification and the EcoStore in September, the Resale Store in October, streaks in November, and rentals and the AI assistant in December.

All figures in the screenshots come from test accounts. We are not claiming customers, revenue or partnerships at this stage.

---

# 17. Roadmap and budget

| Phase | Focus | What we need to prove |
|---|---|---|
| **0. Pilot readiness** | Payments, orders, weight-linked rewards, security, recycler agreement | The complete loop works with real money and material |
| **1. One locality** | 100 to 500 users | Households return, and pickups cover their direct cost |
| **2. One city** | Apartment partnerships and denser routes | A repeatable, efficient operation |
| **3. Several cities** | Recycler network, city teams, mobile app | The model works beyond the first city |
| **4. National platform** | Corporate and civic partnerships | Scale |

## 17.1 Pilot measures

| Measure | Why it matters |
|---|---|
| Repeat pickup rate within 30 days | Shows whether a habit is forming |
| Average kilograms per pickup | Drives profitability |
| Contribution per pickup | Shows whether the model works |
| Share of requests completed, and time to collect | Shows service quality |
| AI match accuracy, including wrongly rejected photos | Shows whether verification can be trusted |
| Coins redeemed against coins issued | Shows whether the reward has value |

## 17.2 Early budget estimate

| Item | Estimate |
|---|---|
| Hosting | ₹5,000 to ₹15,000 per month |
| Storage and APIs | ₹5,000 per month |
| Initial inspector payouts | ₹20,000 to ₹50,000 |
| Branding and design | ₹10,000 to ₹30,000 |
| Marketing | ₹20,000 to ₹50,000 |
| Miscellaneous operations | ₹20,000 |
| **Initial single-city estimate** | **₹1 lakh to ₹3 lakh** |

This is the founder's early estimate for a lean start. It does not include salaries, a warehouse, vehicles, EcoStore inventory or a mobile app.

---

# 18. Risks and how we plan to manage them

| Risk | Response |
|---|---|
| **Collection costs more than the material is worth** | Dense localities, minimum weights, grouped pickups, weight-linked rewards |
| **Established competitors** | Begin in a small area and compete on trust, retention and reuse |
| **AI mistakes in photos or weight** | Real weighing for payments, human review of disputes, accuracy tracking |
| **Fraud** | Photo matching, a new OTP per pickup, location checks and ratings **(Planned additions)** |
| **Too many unspent coins** | Coin limits per product, expiry rules, and tracking of outstanding coins |
| **Low retention** | Streaks, useful products, reminders and impact milestones |
| **Dependence on one AI provider** | AI calls are kept in separate modules, so a model can be replaced |
| **Handling sensitive data** | Encryption, restricted access and a data protection review |
| **Doing too much too early** | The pilot focuses on pickups and rewards first |

---

# 19. Closing

Every household creates waste, every day. Most of it leaves home without anyone thinking about its value.

Trash2Cash gives that waste a price, a process and a purpose. The product works end to end in prototype. The next step is to prove, in one locality, that households will make it a habit and that each pickup can pay for itself.

> **Recycle. Reward. Repeat.**

---

# Appendix A: Glossary

| Term | Meaning |
|---|---|
| **TrashCoin** | Reward unit, worth ₹1 in the EcoStore |
| **Inspector** | A reviewed pickup partner |
| **Pickup OTP** | The household's 6-digit code used to confirm a collection |
| **Coin limit** | The share of a product's price paid in coins |
| **Match confidence** | The AI's certainty that two sets of photos show the same waste |
| **MRP** | Maximum retail price |
| **RAG** | A method that lets an AI answer from a chosen set of documents |

# Appendix B: Rules and limits in the prototype

| Area | Rule |
|---|---|
| **Login session** | 1 day |
| **Names** | 2 to 25 characters each for first and last name |
| **Pickup photos** | Up to 3 at request, 3 at collection and 3 at delivery |
| **Resale photos** | 1 to 4 per listing |
| **File size** | 5 MB per image |
| **Cancellation** | Within 10 seconds of the request |
| **Photo match** | AI must report a match with at least 80% confidence |
| **OTP** | 6 digits, one per household account |
| **Coins credited** | At confirmed collection |
| **Inspector payout recorded** | At verified delivery: ₹10 + ₹5 per estimated kg |
| **No weight estimate** | Impact uses 2.5 kg; the inspector payout uses the ₹10 base only |
| **Inspector alerts** | In-app, refreshed every 30 seconds; the latest 50 are kept in view |
| **EcoStore quantity** | Whole numbers from 1, up to available stock |
| **Default coin limit** | 50% of the sale price |
| **Resale listing period** | 30 days by default, set by the admin |
| **Kabir questions** | 2 to 500 characters, 5 per minute per person |
| **Kabir knowledge** | 3 role guides split into 55 searchable sections |

# Appendix C: API map

All paths begin with `/api/v1`. Every endpoint needs a login except registration and login.

| Group | Endpoints | Purpose |
|---|---|---|
| `/users` | 4 | Register, log in, view and update profile |
| `/inspectors` | 5 | Apply, log in, view and update profile, go online or offline |
| `/pickups` | 8 | Request, view, cancel, accept, verify photos, confirm OTP, deliver |
| `/notifications` | 2 | View and mark as read |
| `/products` | 3 | Browse, view and buy EcoStore products |
| `/resale` | 6 | List, browse, view and delete resale items |
| `/admin` | 15 | Users, inspectors, pickups, products and resale review |
| `/chat` | 1 | Ask Kabir |
| **Total** | **44** | |

# Appendix D: Sources

1. Parliament of India, reply on solid waste management citing CPCB data for 2021–22. https://eparlib.sansad.in/bitstream/123456789/801311/1/AU919.pdf
2. Down To Earth, 29 January 2026, on the Solid Waste Management Rules, 2026. https://www.downtoearth.org.in/waste/indias-new-solid-waste-management-rules-promise-greater-discipline-while-navigating-familiar-fault-lines
3. The Better India, 23 January 2024, on Goodeebag. https://thebetterindia.com/339577/hyderabad-abhishek-agarwal-goodeebag-free-waste-recycling-service
4. The Better India, 18 June 2025, on ScrapDeal. https://thebetterindia.com/451566/scrapdeal-pune-recycling-startup

Product facts in this document describe the Trash2Cash prototype as of December 2026.
