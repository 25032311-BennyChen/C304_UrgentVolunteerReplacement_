import { useState } from "react";
import MyShiftsPage from "./MyShiftsPage";
import PointsRewardsPage from "./PointsRewardsPage";
import ProfilePage from "./ProfilePage";
import {
  getApplicationPoints,
  getBalance,
  hasShiftEnded,
  hasShiftStarted,
  validateWithdrawalReason,
} from "../utils/shiftUtils";
import Navbar from "./Navbar";
import VolunteerHome from "./VolunteerHome";
import VolunteerRequests from "./VolunteerRequests";

// ---- When the organiser pages are merged, add (Benny's files): ----
import OrganiserHome from "./OrganiserHome";
import OrganiserDashboard from "./OrganiserDashboard";
// and render them for the "home" / "dashboard" pages like the volunteer pages below.
// Jia Jie's navigation + role switching will replace the mock user selector below.

// Dates are generated relative to now so that withdrawal, completion and urgency rules
// can always be tested. (Benny's records E01, E02 and S01 keep their original values.)
const HOUR = 60 * 60 * 1000;
const at = (hoursFromNow) => new Date(Date.now() + hoursFromNow * HOUR).toISOString();

const fail = (message) => ({ ok: false, message });

function makeId(prefix) {
  return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

export function hasAwardedPoints(transactions, applicationId) {
  return transactions.some(
    (t) => t.type === "earn" && t.applicationId === applicationId
  );
}

// Withdraw an approved, not-yet-started shift and release it for other volunteers.
export function withdrawShift({ applications, shifts }, userId, applicationId, reason, now = new Date()) {
  const application = applications.find((a) => a.id === applicationId);
  const shift = application && shifts.find((s) => s.id === application.shiftId);

  if (!application || !shift) return fail("Shift record not found.");
  if (application.volunteerId !== userId) return fail("You can only withdraw from your own shifts.");
  if (application.status !== "approved") return fail("Only approved shifts can be withdrawn.");
  if (hasShiftStarted(shift, now)) {
    return fail("This shift has already started, so it can no longer be withdrawn.");
  }
  const reasonError = validateWithdrawalReason(reason);
  if (reasonError) return fail(reasonError);

  return {
    ok: true,
    message: "You have withdrawn from the shift. It is now open for other volunteers.",
    // A withdrawn application no longer occupies capacity; the shift is flagged so it
    // can appear on the Volunteer Home urgency board.
    applications: applications.map((a) =>
      a.id === applicationId ? { ...a, status: "withdrawn", withdrawalReason: reason.trim() } : a
    ),
    shifts: shifts.map((s) => (s.id === shift.id ? { ...s, replacementNeeded: true } : s)),
  };
}

// Mark an approved, finished shift as completed and award points exactly once.
export function completeApplication({ applications, shifts, pointTransactions }, applicationId, now = new Date()) {
  const application = applications.find((a) => a.id === applicationId);
  const shift = application && shifts.find((s) => s.id === application.shiftId);

  if (!application || !shift) return fail("Application not found.");
  if (application.status !== "approved") return fail("Only approved shifts can be marked completed.");
  if (!hasShiftEnded(shift, now)) return fail("The shift has not ended yet.");
  if (hasAwardedPoints(pointTransactions, applicationId)) {
    return fail("Points were already awarded for this shift.");
  }

  const points = getApplicationPoints(application, shift);
  const timestamp = now.toISOString();

  return {
    ok: true,
    message: `Completion verified. ${points} points awarded.`,
    applications: applications.map((a) =>
      a.id === applicationId
        ? { ...a, status: "completed", completedAt: timestamp, awardedPoints: points, agreedPoints: points }
        : a
    ),
    pointTransactions: [
      ...pointTransactions,
      {
        id: makeId("T"),
        userId: application.volunteerId,
        applicationId,
        rewardId: null,
        amount: points,
        type: "earn",
        createdAt: timestamp,
      },
    ],
  };
}

// Redeem a reward: needs stock and enough points. Deducts points and reduces stock.
export function redeemReward({ rewards, pointTransactions }, userId, rewardId, now = new Date()) {
  const reward = rewards.find((r) => r.id === rewardId);
  if (!reward) return fail("Reward not found.");
  if (reward.stock <= 0) return fail(`${reward.name} is out of stock.`);

  const balance = getBalance(pointTransactions, userId);
  if (balance < reward.cost) {
    return fail(`Not enough points. You need ${reward.cost - balance} more to redeem ${reward.name}.`);
  }

  return {
    ok: true,
    message: `Redeemed ${reward.name}. Your new balance is ${balance - reward.cost} points.`,
    rewards: rewards.map((r) => (r.id === rewardId ? { ...r, stock: r.stock - 1 } : r)),
    pointTransactions: [
      ...pointTransactions,
      {
        id: makeId("T"),
        userId,
        applicationId: null,
        rewardId,
        amount: -reward.cost,
        type: "redeem",
        createdAt: now.toISOString(),
      },
    ],
  };
}

export function saveProfile(users, userId, changes) {
  const emailTaken = users.some(
    (u) => u.id !== userId && u.email.toLowerCase() === changes.email.toLowerCase()
  );
  if (emailTaken) return fail("That email is already used by another account.");

  return {
    ok: true,
    message: "Profile updated.",
    users: users.map((u) => (u.id === userId ? { ...u, ...changes } : u)),
  };
}

function App({ renderExtras }) {
  const [page, setPage] = useState("VolunteerHome");
  const [currentUserId, setCurrentUserId] = useState("U02"); // mock user selector

  const [users, setUsers] = useState([
    { id: "U01", name: "Demo Organiser", email: "organiser@shiftrescue.test", role: "organiser", organisation: "Community Events Committee", skills: [] },
    { id: "U02", name: "Demo Volunteer", email: "volunteer@shiftrescue.test", role: "volunteer", organisation: "", skills: ["First aid", "Mandarin"] },
    { id: "U03", name: "Second Volunteer", email: "volunteer2@shiftrescue.test", role: "volunteer", organisation: "", skills: ["Photography"] },
  ]);

  const [events, setEvents] = useState([
    {
      id: "E01",
      organiserId: "U01",
      title: "Community Food Packing",
      description: "Pack grocery bags for neighbourhood households.",
      location: "Community Hall",
      startDate: "2027-01-09",
      endDate: "2027-01-09"
    },
    {
      id: "E02",
      organiserId: "U01",
      title: "Campus Open House",
      description: "Welcome visitors and guide them around campus.",
      location: "Visitor Centre",
      startDate: "2027-01-16",
      endDate: "2027-01-16"
    },
    { id: "E03", organiserId: "U01", title: "East Coast Beach Clean-up", description: "Community beach clean-up.", location: "East Coast Park Area C", startDate: at(80).slice(0, 10), endDate: at(104).slice(0, 10) },
    { id: "E04", organiserId: "U01", title: "Library Book Sorting", description: "Sort and shelve donated books.", location: "Block 12 Community Library", startDate: at(-5).slice(0, 10), endDate: at(34).slice(0, 10) },
    { id: "E05", organiserId: "U01", title: "Freshmen Orientation Camp", description: "Orientation activities for new students.", location: "RP Sports Hall", startDate: at(-200).slice(0, 10), endDate: at(-190).slice(0, 10) },
  ]);

  const [shifts, setShifts] = useState([
    {
      id: "S01",
      eventId: "E01",
      roleName: "Packing crew",
      startAt: "2027-01-09T09:00:00+08:00",
      endAt: "2027-01-09T12:00:00+08:00",
      capacity: 3,
      replacementNeeded: false
    },
    { id: "S02", eventId: "E02", roleName: "Visitor Guide", startAt: at(4), endAt: at(7), capacity: 1, replacementNeeded: false },
    { id: "S03", eventId: "E02", roleName: "Registration Desk", startAt: at(50), endAt: at(54), capacity: 2, replacementNeeded: false },
    { id: "S04", eventId: "E03", roleName: "Clean-up Crew", startAt: at(100), endAt: at(104), capacity: 5, replacementNeeded: false },
    { id: "S05", eventId: "E04", roleName: "Sorting Helper", startAt: at(-5), endAt: at(-2), capacity: 3, replacementNeeded: false },
    { id: "S06", eventId: "E04", roleName: "Shelving Volunteer", startAt: at(30), endAt: at(34), capacity: 2, replacementNeeded: false },
    { id: "S07", eventId: "E05", roleName: "Usher", startAt: at(-200), endAt: at(-196), capacity: 2, replacementNeeded: false },
    { id: "S08", eventId: "E05", roleName: "Photographer", startAt: at(-195), endAt: at(-191), capacity: 1, replacementNeeded: false },
    { id: "S09", eventId: "E03", roleName: "Water Station", startAt: at(80), endAt: at(84), capacity: 1, replacementNeeded: true },
  ]);

  // status: pending | approved | rejected | withdrawn | completed
  const [applications, setApplications] = useState([
    { id: "A01", shiftId: "S01", volunteerId: "U02", status: "approved", appliedAt: at(-20), withdrawalReason: "", awardedPoints: 0, completedAt: null, agreedPoints: 100, isReplacement: false },
    { id: "A02", shiftId: "S01", volunteerId: "U03", status: "pending", appliedAt: at(-3), withdrawalReason: "", awardedPoints: 0, completedAt: null, agreedPoints: null, isReplacement: false },
    { id: "A03", shiftId: "S02", volunteerId: "U02", status: "approved", appliedAt: at(-20), withdrawalReason: "", awardedPoints: 0, completedAt: null, agreedPoints: 150, isReplacement: true },
    { id: "A04", shiftId: "S03", volunteerId: "U02", status: "pending", appliedAt: at(-3), withdrawalReason: "", awardedPoints: 0, completedAt: null, agreedPoints: null, isReplacement: false },
    { id: "A05", shiftId: "S04", volunteerId: "U02", status: "approved", appliedAt: at(-30), withdrawalReason: "", awardedPoints: 0, completedAt: null, agreedPoints: 100, isReplacement: false },
    { id: "A06", shiftId: "S05", volunteerId: "U02", status: "approved", appliedAt: at(-60), withdrawalReason: "", awardedPoints: 0, completedAt: null, agreedPoints: 110, isReplacement: true },
    { id: "A07", shiftId: "S06", volunteerId: "U02", status: "rejected", appliedAt: at(-10), withdrawalReason: "", awardedPoints: 0, completedAt: null, agreedPoints: null, isReplacement: false },
    { id: "A08", shiftId: "S07", volunteerId: "U02", status: "completed", appliedAt: at(-260), withdrawalReason: "", awardedPoints: 100, completedAt: at(-195), agreedPoints: 100, isReplacement: false },
    { id: "A09", shiftId: "S08", volunteerId: "U02", status: "completed", appliedAt: at(-210), withdrawalReason: "", awardedPoints: 125, completedAt: at(-190), agreedPoints: 125, isReplacement: true },
    { id: "A10", shiftId: "S09", volunteerId: "U02", status: "withdrawn", appliedAt: at(-40), withdrawalReason: "I have a clashing exam paper that morning.", awardedPoints: 0, completedAt: null, agreedPoints: 100, isReplacement: false },
    { id: "A11", shiftId: "S04", volunteerId: "U03", status: "approved", appliedAt: at(-25), withdrawalReason: "", awardedPoints: 0, completedAt: null, agreedPoints: 100, isReplacement: false },
  ]);

  const [rewards, setRewards] = useState([
    { id: "R01", name: "Digital Badge", description: "A collectible ShiftRescue profile badge (simulated).", cost: 100, stock: 9 },
    { id: "R02", name: "Canteen Voucher (mock)", description: "Simulated $5 canteen voucher. Not a real voucher.", cost: 200, stock: 5 },
    { id: "R03", name: "Certificate of Appreciation", description: "Simulated digital certificate for your portfolio.", cost: 300, stock: 20 },
    { id: "R04", name: "Limited Tote Bag (mock)", description: "Simulated merchandise item.", cost: 150, stock: 0 },
  ]);

  // amount: positive = earn, negative = redeem. Demo Volunteer balance = 100 + 125 - 100 = 125
  const [pointTransactions, setPointTransactions] = useState([
    { id: "T01", userId: "U02", applicationId: "A08", rewardId: null, amount: 100, type: "earn", createdAt: at(-195) },
    { id: "T02", userId: "U02", applicationId: "A09", rewardId: null, amount: 125, type: "earn", createdAt: at(-190) },
    { id: "T03", userId: "U02", applicationId: null, rewardId: "R01", amount: -100, type: "redeem", createdAt: at(-100) },
  ]);

  const currentUser = users.find((u) => u.id === currentUserId);
  const isVolunteer = currentUser.role === "volunteer";

  // Handlers: the rules are the exported functions above; each returns { ok, message }.
  function handleWithdraw(applicationId, reason) {
    const result = withdrawShift({ applications, shifts }, currentUser.id, applicationId, reason);
    if (result.ok) {
      setApplications(result.applications);
      setShifts(result.shifts);
    }
    return result;
  }

  function handleCompleteApplication(applicationId) {
    const result = completeApplication({ applications, shifts, pointTransactions }, applicationId);
    if (result.ok) {
      setApplications(result.applications);
      setPointTransactions(result.pointTransactions);
    }
    return result;
  }

  function handleRedeemReward(rewardId) {
    const result = redeemReward({ rewards, pointTransactions }, currentUser.id, rewardId);
    if (result.ok) {
      setRewards(result.rewards);
      setPointTransactions(result.pointTransactions);
    }
    return result;
  }

  function handleSaveProfile(userId, changes) {
    const result = saveProfile(users, userId, changes);
    if (result.ok) setUsers(result.users);
    return result;
  }

  function handleUserChange(e) {
    const nextUser = users.find((u) => u.id === e.target.value);
    setCurrentUserId(nextUser.id);
    setPage(nextUser.role === "volunteer" ? "VolunteerHome" : "OrganiserHome");
  }

  return (
    <>
      <header className="sr-header">
        <div className="sr-header-inner">
          <div className="sr-brand"><span aria-hidden="true">✚</span> ShiftRescue</div>
          <Navbar role={currentUser.role} page={page} setPage={setPage} />
          <div className="sr-user">
            <span className="sr-user-mark" aria-hidden="true">♙</span>
            <label className="sr-only" htmlFor="user-select">Mock user</label>
            <select id="user-select" value={currentUserId} onChange={handleUserChange}>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.role})
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      {currentUser.role === "organiser" && page === "OrganiserHome" && (
        <OrganiserHome
          organiserId={currentUser.id}
          events={events}
          setEvents={setEvents}
          shifts={shifts}
          setShifts={setShifts}
          applications={applications}
        />
      )}

      {currentUser.role === "organiser" && page === "OrganiserDashboard" && (
        <OrganiserDashboard
          organiserId={currentUser.id}
          events={events}
          shifts={shifts}
          applications={applications}
        />
      )}

      {isVolunteer && page === "VolunteerHome" && (
        <VolunteerHome
          volunteerId={currentUser.id}
          events={events}
          shifts={shifts}
          applications={applications}
          setApplications={setApplications}
        />
      )}

      {currentUser.role === "organiser" && page === "VolunteerRequests" && (
        <VolunteerRequests
          organiserId={currentUser.id}
          users={users}
          events={events}
          shifts={shifts}
          applications={applications}
          setApplications={setApplications}
          setShifts={setShifts}
          onComplete={handleCompleteApplication}
        />
      )}

      {isVolunteer && page === "my-shifts" && (
        <MyShiftsPage
          currentUser={currentUser}
          applications={applications}
          shifts={shifts}
          events={events}
          onWithdraw={handleWithdraw}
        />
      )}

      {isVolunteer && page === "rewards" && (
        <PointsRewardsPage
          currentUser={currentUser}
          applications={applications}
          shifts={shifts}
          events={events}
          rewards={rewards}
          pointTransactions={pointTransactions}
          onRedeem={handleRedeemReward}
        />
      )}

      {page === "profile" && (
        <ProfilePage key={currentUser.id} user={currentUser} onSave={handleSaveProfile} />
      )}

      {renderExtras &&
        renderExtras({
          currentUser,
          applications,
          shifts,
          events,
          onComplete: handleCompleteApplication,
        })}
    </>
  );
}

export default App;
