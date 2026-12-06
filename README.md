# ShiftRescue

**Volunteer event, shift replacement and rewards management** | C304 Cloud App Development, CA1 (Frontend Solution Proposal and Prototype) | Team of 3

ShiftRescue is a React web application that brings event creation, volunteer applications, urgent shift replacement and recognition into one workflow. Its main idea is an **urgency-based replacement board**: when a volunteer withdraws, the vacancy is published straight away so another volunteer can take it. Points and rewards are a supporting engagement feature.

**GitHub repository:** https://github.com/25032311-BennyChen/C304_UrgentVolunteerReplacement_
Final integrated code is on the branch `integration/shiftrescue`.

---

## Contents
1. [Setup and run instructions](#1-setup-and-run-instructions)
2. [Problem statement, target users and user needs](#2-problem-statement-target-users-and-user-needs)
3. [Feature list and page/navigation description](#3-feature-list-and-pagenavigation-description)
4. [Component tree](#4-component-tree)
5. [Mock data and planned backend entities](#5-mock-data-and-planned-backend-entities)
6. [Planned API endpoints for CA2](#6-planned-api-endpoints-for-ca2)
7. [Teamwork distribution and individual contribution evidence](#7-teamwork-distribution-and-individual-contribution-evidence)
8. [GitHub Insights: commit distribution](#8-github-insights-commit-distribution)
9. [Screenshots of core features](#9-screenshots-of-core-features)
10. [References](#10-references)

---

## 1. Setup and run instructions

**Requirements:** Node.js 18 or newer and npm.

```bash
git clone https://github.com/25032311-BennyChen/C304_UrgentVolunteerReplacement_.git
cd C304_UrgentVolunteerReplacement_
git checkout integration/shiftrescue
npm install
npm start
```

Open http://localhost:3000. The page reloads when you edit a file.

| Command | What it does |
| --- | --- |
| `npm start` | Runs the app in development mode |

Use the **mock user dropdown** (top right) to switch between:

| User | Role | Use it to |
| --- | --- | --- |
| Demo Organiser | organiser | Manage events and shifts, review requests, verify completed shifts |
| Demo Volunteer | volunteer | Find events, apply, withdraw, earn and redeem points |
| Second Volunteer | volunteer | Test a second volunteer applying for the same shifts |

Sample dates are generated relative to the current time, so withdrawal, urgency and completion rules can be tried on any day.

---

## 2. Problem statement, target users and user needs

### Problem
Student-led event committees and small volunteer-dependent organisations often rely on group chats, spreadsheets and manual coordination to recruit volunteers and assign shifts. When a volunteer withdraws at short notice, organisers must spot the gap, contact possible replacements and update records by hand. This delays decisions, leaves shifts understaffed and causes confusion about application status.

**Why a web app:** one shared, always up-to-date view of events, shifts, applications and vacancies removes the manual chasing, and volunteers and organisers can each see only what they need.

### Evidence that the problem exists

| Evidence | Relevance to ShiftRescue |
| --- | --- |
| CNA (2024): The Food Bank Singapore reported about two last-minute cancellations or rescheduling incidents per month despite advance scheduling [1] | Supports a focused replacement workflow and visible vacancies |
| NCSS (2024): of 212 social service agencies surveyed in 2023, 55% had a volunteer management system (44% in 2021) and 45% did not [2] | Shows room for structured management tools |
| NVPC National Giving Study 2025 [3] | Supports flexible shift selection and the ability to withdraw from commitments |
| Cho, Wong and Chiu (2020): schedule flexibility and rewards/recognition were linked with volunteer satisfaction and intention to continue [4] | Supports exploring flexible shifts and recognition. It is not proof that points reduce cancellations |

**Evidence limitation:** these sources show a real problem in Singapore but do not measure cancellations in RP clubs specifically. The workflow should be validated with student event organisers and volunteers before claiming RP-specific demand.

### Target users and needs

| User group | Core needs |
| --- | --- |
| **Organisers:** student clubs, event committees, small volunteer-dependent organisations | Create events and shifts, monitor staffing, review applications, find replacements quickly, verify completed shifts |
| **Volunteers:** students and community volunteers | Discover suitable events, understand urgency and roles, apply and track status, withdraw when unavailable, receive recognition |

---

## 3. Feature list and page/navigation description

### Pages by role
The navigation bar changes with the selected role. The Profile page is shared.

| Role | Page (menu label) | Key features |
| --- | --- | --- |
| Organiser | **Home** | List own events. Create, edit, delete events. Add, edit, delete shifts with capacity. Validate dates and capacity. |
| Organiser | **Dashboard** | Totals for events, upcoming events, total/filled/vacant places, pending requests and a staffing coverage ring. Updates from shared data. |
| Organiser | **Volunteer Requests** | List applications for own events. Filter by status. Approve or reject. Block approval if the shift is full or started. Lock the points at approval. Verify completion. |
| Volunteer | **Find Events** | Browse events and shifts. Search. Apply. Prevent duplicate, full or started-shift applications. **Replacement Board** of vacant shifts. |
| Volunteer | **My Shifts** | View pending, approved, rejected, withdrawn and completed shifts. Filter by status. Withdraw from an approved shift with a validated reason and a confirmation step. |
| Volunteer | **Points & Rewards** | Points balance. Expected points. Reward catalogue with redemption rules. Redeem with confirmation. Points and redemption history. |
| Both | **Profile** | View and edit name and email. Organisers edit organisation. Volunteers edit skills. Validation and feedback. |

### Navigation
`ShiftRescueWorkspace` keeps the current `page` in state, and `Navbar` calls `setPage`. Planned paths for the final CA2 application:

| Entry | Paths |
| --- | --- |
| Organiser | `/organiser/home`, `/organiser/dashboard`, `/organiser/requests`, `/profile` |
| Volunteer | `/volunteer/home`, `/volunteer/my-shifts`, `/volunteer/rewards`, `/profile` |
| Authentication (CA2) | `/login`, `/register`, then the role's home page |

### Core user journey

| Step | Page and outcome |
| --- | --- |
| 1. Create | Organiser Home: create an event and open shifts |
| 2. Apply and approve | Find Events: volunteer applies. Volunteer Requests: organiser approves. My Shifts shows the confirmed shift |
| 3. Recover | My Shifts: volunteer withdraws with a reason. The shift appears on the Replacement Board. Another volunteer applies and the organiser approves |
| 4. Complete and reward | Volunteer Requests: organiser verifies completion. Points & Rewards: points are credited and a mock reward can be redeemed |

### Urgency and points rules

| Priority | Time until shift starts | Completion points |
| --- | --- | --- |
| Critical | Under 6 hours | 150 |
| Urgent | 6 to 24 hours | 125 |
| High | Over 24 to 72 hours | 110 |
| Normal | Over 72 hours | 100 |

Regular shifts earn 100 points. Only genuine replacement vacancies get the urgency bonus. The value is **locked when the organiser approves**. Points are awarded **once**, only after organiser-verified completion. Rewards are simulated, not real vouchers. These thresholds are team-proposed rules.

---

## 4. Component tree

```
index.js
 └─ App.js
     └─ ShiftRescueWorkspace          shared state, mock data, handlers, page switching
         ├─ Navbar                    role-based menu + setPage
         │
         ├─ Organiser pages
         │   ├─ OrganiserHome         event and shift forms, lists
         │   ├─ OrganiserDashboard    staffing statistics
         │   └─ VolunteerRequests     filter, approve/reject, verify completion
         │
         ├─ Volunteer pages
         │   ├─ VolunteerHome         search, shift list, Replacement Board, apply
         │   ├─ MyShiftsPage
         │   │   ├─ ShiftRecordCard   one card per application (list)
         │   │   │   └─ WithdrawForm  reason validation + confirmation
         │   │   └─ FeedbackMessage
         │   └─ PointsRewardsPage
         │       ├─ BalanceSummary
         │       ├─ RewardCard        one card per reward (list), confirm redeem
         │       ├─ TransactionHistory  filterable history table
         │       └─ FeedbackMessage
         │
         └─ ProfilePage               shared by both roles (own validation + FeedbackMessage)

utils/shiftUtils.js                   shared helpers: urgency, points, balance, time, validation
App.css                               styling
```

**Data flow:** `ShiftRescueWorkspace` owns all shared arrays (lifted state) and passes data and callbacks to pages as props. Pages never change shared data directly. They call a function from props, and the workspace stores the new arrays, so every page re-renders consistently.

**Key shared functions** (`ShiftRescueWorkspace.js` unless noted)

| Function | Purpose |
| --- | --- |
| `withdrawShift` | Checks ownership, approved status, not started and a valid reason. Sets the application to withdrawn and flags the shift `replacementNeeded` |
| `completeApplication` | Checks approved, ended and not already paid. Marks completed and adds one earn transaction |
| `redeemReward` | Checks stock and balance. Adds a negative transaction and reduces stock |
| `saveProfile` | Updates a user and rejects a duplicate email |
| `getPriority`, `calculateAgreedPoints`, `getApplicationPoints`, `getBalance`, `validateWithdrawalReason` (`utils/shiftUtils.js`) | Urgency levels, locked points, balance and validation |

---

## 5. Mock data and planned backend entities

For CA1, data is JavaScript arrays held in `ShiftRescueWorkspace` state. IDs are stable so the same event, shift and application appear on every page. All records are fictional. Field names match the planned CA2 database.

| Entity (array) | Fields | Notes |
| --- | --- | --- |
| **User** (`users`) | `id`, `name`, `email`, `role`, `organisation`, `skills` | `role` is `organiser` or `volunteer`. CA2 adds `passwordHash`. 3 sample users |
| **Event** (`events`) | `id`, `organiserId`, `title`, `description`, `location`, `startDate`, `endDate` | Belongs to one organiser. 5 sample events |
| **Shift** (`shifts`) | `id`, `eventId`, `roleName`, `startAt`, `endAt`, `capacity`, `replacementNeeded` | Remaining places are calculated from approved and completed applications. 9 sample shifts |
| **Application** (`applications`) | `id`, `shiftId`, `volunteerId`, `status`, `appliedAt`, `withdrawalReason`, `awardedPoints`, `completedAt`, `agreedPoints`, `isReplacement` | `status`: pending, approved, rejected, withdrawn, completed. 11 sample applications |
| **Reward** (`rewards`) | `id`, `name`, `description`, `cost`, `stock` | Mock catalogue. 4 sample rewards |
| **PointTransaction** (`pointTransactions`) | `id`, `userId`, `applicationId`, `rewardId`, `amount`, `type`, `createdAt` | Positive `earn`, negative `redeem`. 3 sample transactions |

Example records:

```js
users:        { id: "U02", name: "Demo Volunteer", role: "volunteer", skills: ["First aid", "Mandarin"] }
events:       { id: "E02", organiserId: "U01", title: "Campus Open House", location: "Visitor Centre" }
shifts:       { id: "S02", eventId: "E02", roleName: "Visitor Guide", capacity: 1, replacementNeeded: false }
applications: { id: "A03", shiftId: "S02", volunteerId: "U02", status: "approved", agreedPoints: 150, isReplacement: true }
rewards:      { id: "R01", name: "Digital Badge", cost: 100, stock: 9 }
pointTransactions: { id: "T02", userId: "U02", applicationId: "A09", amount: 125, type: "earn" }
```

### Relationships and derived values
- One organiser creates many events. One event has many shifts. One shift receives many applications.
- One volunteer has many applications and many point transactions.
- **Vacancy** = capacity minus approved or completed applications. A withdrawn or rejected application does not use a place.
- **Points balance** = sum of the volunteer's transactions (never stored separately, so it cannot drift).

---

## 6. Planned API endpoints for CA2

Planned Node.js / Express REST API with a database. **These endpoints are not implemented in CA1.**

| Method and path | Purpose | Expected data |
| --- | --- | --- |
| `POST /api/auth/register`, `POST /api/auth/login` | Register or sign in | In: name, email, password (role on registration). Out: user and session/token |
| `GET /api/me`, `PATCH /api/me` | Read or update own profile | In: name, organisation, skills. Out: user |
| `GET /api/events` | List events by role | Query: search, mine. Out: Event[] with vacancy summary |
| `POST /api/events` | Create an event | In: title, description, location, dates. Out: Event |
| `PATCH /api/events/:id`, `DELETE /api/events/:id` | Edit or remove own event | In: changed fields. Out: Event / 204 |
| `GET /api/shifts` | List available or event shifts | Query: eventId, available, urgent. Out: Shift[] with priority |
| `POST /api/events/:id/shifts` | Create a shift for own event | In: roleName, startAt, endAt, capacity. Out: Shift |
| `PATCH /api/shifts/:id`, `DELETE /api/shifts/:id` | Edit or remove a shift | In: changed fields. Out: Shift / 204 |
| `POST /api/applications` | Apply for a shift | In: shiftId. Out: pending Application |
| `GET /api/applications` | List requests or own shifts | Query: status, eventId. Out: Application[] scoped to role |
| `PATCH /api/applications/:id` | Approve, reject, withdraw or complete | In: action, reason (for withdrawal). Out: updated Application. Completion credits points once |
| `GET /api/dashboard` | Organiser overview | Out: counts of events, assigned places, vacancies, requests |
| `GET /api/points` | Points balance and history | Out: balance, PointTransaction[] |
| `GET /api/rewards` | List rewards | Out: Reward[] |
| `POST /api/rewards/:id/redeem` | Redeem a reward | Out: transaction, updated balance and stock |

**CA2 server-side controls:** validate role, event ownership, shift capacity, dates, duplicate and overlapping applications, allowed status transitions and reward balance. Use atomic operations for approvals and redemptions. Return 400, 401, 403, 404 or 409 as appropriate. Store passwords as hashes. These repeat the rules the CA1 frontend already checks, because the browser cannot be trusted.

---

## 7. Teamwork distribution and individual contribution evidence

Each member owns identifiable pages and components.

### Benny: Event Management & Dashboard

| | |
| --- | --- |
| **Pages and components** | `OrganiserHome.js`, `OrganiserDashboard.js`; integration of all pages in `ShiftRescueWorkspace.js`; `App.css` styling |
| **Features** | Create, edit and delete events and shifts. Required-field checks. A shift must end after it starts. Capacity cannot drop below the volunteers already assigned. Event dates must include existing shifts. Dashboard totals, vacancies, pending requests and a coverage ring computed from shared data |
| **Also responsible for** | Event and shift mock data, data relationships, event-related API endpoints |
| **Commit evidence** | `4718c84` event management, `f798e90` shift management and staffing counts, `278d61f` dashboard, `3b827c9` required fields, `6a340ec` and `195ef50` merges, `14e071b` folder structure, `e2da295` CSS |
| **Improvement notes** | Added required-field checks and the capacity/date validations; merged the pages so the dashboard reads the same shared application data. |

### Jia Jie: Volunteer Recruitment & Urgent Replacement

| | |
| --- | --- |
| **Pages and components** | `VolunteerHome.js`, `VolunteerRequests.js`, `Navbar.js` |
| **Features** | Event search. Apply for a shift, with duplicate, full and started-shift checks. Replacement Board listing vacant replacement shifts (not expired, with places left), soonest first. Organiser request list with status filter, approve and reject. Approval is blocked if the shift is full or started, and the points are locked with `calculateAgreedPoints`. The replacement flag clears once the vacancy is filled |
| **Also responsible for** | Navigation bar, mock user/role switching, role-specific page visibility |
| **Commit evidence** | `9a93bd8` navbar and pages, `261da0b` volunteer home and requests, `2a73ede` approve and reject, `a787d92` completed functions |
| **Improvement notes** | Added approval checks for capacity and started shifts, and locked points at approval. |

### Ahmad: Shift Management, Rewards & Profile

| | |
| --- | --- |
| **Pages and components** | `MyShiftsPage.js` (`ShiftRecordCard`, `WithdrawForm`), `PointsRewardsPage.js` (`BalanceSummary`, `RewardCard`, `TransactionHistory`), `ProfilePage.js`, `utils/shiftUtils.js` |
| **Features** | **My Shifts:** list of the volunteer's applications with all five statuses and a status filter. Withdraw only approved, not-started shifts, with a required reason (10 to 200 characters) and a confirmation step. Withdrawn shifts are released for other volunteers by flagging the shift `replacementNeeded`. **Points & Rewards:** balance, total earned, total redeemed and expected points. Points awarded once after verified completion (duplicate awards blocked). Urgent replacement bonus from the locked `agreedPoints`. Rewards with stock and cost shown, redeem blocked for insufficient points or no stock, confirm step, and a filterable history. **Profile:** role-based fields, validation and duplicate-email check |
| **Workspace functions** | `withdrawShift`, `completeApplication`, `redeemReward`, `saveProfile`, `hasAwardedPoints` in `ShiftRescueWorkspace.js` |
| **Also responsible for** | User and reward mock data, profile and reward API endpoints (section 6) |
| **Commit evidence** | `d8308a6` My Shifts and Rewards pages, `07c3684` organised files and combined utils, `c6738cc` removed lines from App.js, `fedb110` and `82a660c` Profile page |
| **Improvement notes** | (1) The business rules were moved out of the page components into pure functions that return new arrays and an `{ ok, message }` result, so every failure gives a clear reason and the rules can be tested without a browser. (2) The rules are checked again inside `withdrawShift`, even though the Withdraw button is hidden when not allowed, because the interface alone cannot protect the data. (3) The code was reorganised so each page file holds its own child components and only one shared `utils/shiftUtils.js` remains, which cut duplicate helpers. (4) Sample dates were made relative to the current time so the withdrawal and completion rules can always be demonstrated. |

### Benny - Event Management & Dashboard 

#### Organiser Home Page 
- Display a listing of events created by the current organiser.
- Implement event creation, editing and deletion.
- Create and manage volunteer shifts for each event.
- Display event dates, locations, descriptions and volunteer capacity.
- Validate required form fields and shift timings.
- Display success and error messages.

#### Organiser Dashboard Page 
- Display the total number of created events.
- Display assigned volunteers and vacant shifts.
- Calculate volunteer capacity and manpower shortages.
- Display upcoming events and pending application counts.
- Ensure statistics update when shared application data changes.

#### Additional responsibilities
-Prepare event and shift mock data, establish data relationships and document planned event-related API endpoints.

### Jia Jie - Volunteer Recruitment & Urgent Replacement 

#### Volunteer Home Page 
- Display available volunteering events and shifts.
- Implement event search and filtering.
- Display relevant event and shift details.
- Allow volunteers to submit applications.
- Prevent duplicate applications and applications for full or expired -shifts.
- Implement the urgency-based replacement board.
- Calculate urgency levels based on remaining time before a vacant replacement shift starts.
- Sort replacement shifts according to urgency.
- Display application confirmation messages.

#### Organiser Volunteer Requests Page
- Display volunteer applications for the organiser's events.
- Filter applications according to their status.
- Allow organisers to approve or reject applications.
- Update volunteer assignments after approval.
- Prevent approvals that exceed shift capacity.
- Allow organisers to verify completed shifts for reward eligibility.

#### Additional responsibilities
-Implement the navigation bar, mock user-role switching and role-specific page visibility.

### Ahmad - Shift Management, Rewards & Profile 

#### Volunteer My Shifts Page 
- Display shifts that the volunteer has applied for.
- Display pending, approved, rejected, withdrawn and completed statuses.
- Allow volunteers to withdraw from approved shifts before they begin.
- Implement withdrawal confirmation and reason validation.
- Release withdrawn shifts so other volunteers can apply.

#### Volunteer Points & Rewards Page 
- Display the volunteer's available points balance.
- Award points after verified shift completion.
- Calculate bonus points for eligible urgent replacement shifts.
- Display available rewards and redemption requirements.
- Implement reward redemption and points deduction.
- Prevent duplicate point awards and redemption with insufficient points.
- Display points and redemption history.

#### Shared Profile Page 
-Display user information based on the selected role.
-Allow users to edit personal information.
-Display organisation information for organisers.
-Display volunteering skills for volunteers.
-Validate profile form inputs.


#### Additional responsibilities
-Prepare user and reward mock data and document planned profile and reward-related API endpoints.


### Teamwork notes
The team agreed the data shapes up front (section 5) and the page ownership above, worked on separate branches (`Benny/…`, `JJ/…`, `Ahmad/…`), and merged into `integration/shiftrescue`.

---

## 8. GitHub Insights: commit distribution

| Collaborator | Commits | Lines added | Lines removed |
| --- | --- | --- | --- |
| Benny Chen (includes the initial commit made under "25032311_BennyChen") | 11 | 3588 | 664 |
| Jia Jie ("CupOCino") | 11 | 721 | 169 |
| Ahmad ("AhmadRPStudent") | 5 | 1527 | 360 |
| **Total** | **27** | | |

Benny also made the merge commits that combined the three branches. Lines per author reflect who committed a change, not who designed it, so the file ownership in section 7 is the better measure of each member's work.

![Github Commits](docs/screenshots/github-commits.png)

---

## 9. Screenshots of core features

### Organiser: Home
Showing of events that organiser has made.

![Organiser HomePage](docs/screenshots/organiser-home.png)

### Organiser: Dashboard
Showing of summary of Events and volunteer staffing at a glance. With Pie Charts and graphs for easy reading.

![Organiser Dashboard](docs/screenshots/organiser-dashboard.png)

### Organiser: Profile
Organiser can edit their information.

![Organiser Profile](docs/screenshots/organiser-profile.png)

### Volunteer: My Shifts
Status summary, status filter and one card per application. Approved shifts that have not started show a Withdraw button.

![My Shifts page](docs/screenshots/my-shifts.png)

### Volunteer: Points & Rewards
Points balance, earned, redeemed and expected points. Rewards show cost and stock, and explain why a reward cannot be redeemed (needs 75 more points, out of stock). The history table sits below.

![Points and Rewards page](docs/screenshots/points-rewards.png)

### Volunteer: Find Events
Volunteers can find events on this page, shows event days,time and details. Shows whether events had been applied or available.

![Find Events Page](docs/screenshots/find-events.png)

### Volunteer: Replacement Board (Find Events)
A shift released after a withdrawal appears here with its priority and points, so another volunteer can apply.

![Replacement Board](docs/screenshots/replacement-board.png)

### Volunteer: Profile
Volunteers can edit their information,skills.


![Volunteer Profile](docs/screenshots/volunteer-profile.png)

---

## 10. References

1. CNA (2024). Volunteer no-shows? Charities take steps such as screening to curb absenteeism. https://www.channelnewsasia.com/cna-insider/ground-up/volunteer-no-shows-charities-screen-right-fit-4647626
2. NCSS (1 Aug 2024). Social Service Sector Survey on Volunteer Management 2023. https://isomer-user-content.by.gov.sg/24/e02851d5-882a-4ecc-a514-d0b1c1095a3e/press-release---social-service-sector-survey-on-volunteer-management-2023.pdf
3. NVPC. National Giving Study 2025. https://nvpc.org.sg/research/national-giving-study-2025/
4. Cho, H., Wong, Z. E., & Chiu, W. (2020). The Effect of Volunteer Management on Intention to Continue Volunteering: A Mediating Role of Job Satisfaction of Volunteers. SAGE Open, 10(2). https://doi.org/10.1177/2158244020920588
