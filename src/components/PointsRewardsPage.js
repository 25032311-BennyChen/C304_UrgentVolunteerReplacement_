import { useState } from "react";
import { formatDateTime, getApplicationPoints, getBalance, getBonusPoints } from "../utils/shiftUtils";

// Reusable feedback banner. feedback = { type: "success" | "error", message: string } or null.
function FeedbackMessage({ feedback, onDismiss }) {
  if (!feedback) return null;

  const isError = feedback.type === "error";

  return (
    <p className={isError ? "rw-feedback rw-feedback--error" : "rw-feedback"} role={isError ? "alert" : "status"}>
      <strong>{isError ? "Error: " : "Success: "}</strong>
      {feedback.message}{" "}
      {onDismiss && (
        <button type="button" className="oh-button" onClick={onDismiss}>
          Dismiss
        </button>
      )}
    </p>
  );
}

// Volunteer > Points & Rewards page.
// This file holds the page plus its child components:
//   PointsRewardsPage -> BalanceSummary, RewardCard (one per reward), TransactionHistory

// Shows the points balance and a short breakdown. Pure display component.
// Props: balance, totalEarned, totalRedeemed, upcomingPoints (all numbers)
function BalanceSummary({ balance, totalEarned, totalRedeemed, upcomingPoints }) {
  return (
    <dl className="rw-summary" aria-label="Points summary">
      <div className="rw-balance">
        <dt><span aria-hidden="true">🏆</span>Available points</dt>
        <dd>{balance}</dd>
      </div>
      <div className="rw-stat rw-stat--earned">
        <dt><span aria-hidden="true">＋</span>Total earned</dt>
        <dd>{totalEarned}</dd>
      </div>
      <div className="rw-stat rw-stat--redeemed">
        <dt><span aria-hidden="true">◇</span>Total redeemed</dt>
        <dd>{totalRedeemed}</dd>
      </div>
      <div className="rw-stat rw-stat--expected">
        <dt><span aria-hidden="true">▦</span>Expected from approved shifts</dt>
        <dd>{upcomingPoints}</dd>
        {upcomingPoints > 0 && <dd className="rw-stat-note">Credited after the organiser verifies completion.</dd>}
      </div>
    </dl>
  );
}

const rewardIcons = {
  R01: { mark: "✦", color: "teal" },
  R02: { mark: "▤", color: "amber" },
  R03: { mark: "▣", color: "blue" },
  R04: { mark: "◇", color: "red" }
};

// One reward in the catalogue, with a two-step redeem button.
// Props:
//   reward    - { id, name, description, cost, stock }
//   balance   - volunteer's current points
//   onRedeem  - function(rewardId) called after the volunteer confirms
function RewardCard({ reward, balance, onRedeem }) {
  const [isConfirming, setIsConfirming] = useState(false);

  const outOfStock = reward.stock <= 0;
  const shortfall = reward.cost - balance;
  const canAfford = shortfall <= 0;

  function handleRedeemClick() {
    setIsConfirming(true);
  }

  function handleConfirm() {
    setIsConfirming(false);
    onRedeem(reward.id);
  }

  function handleCancel() {
    setIsConfirming(false);
  }

  const icon = rewardIcons[reward.id] || rewardIcons.R01;

  return (
    <li className="rw-card">
      <div className="rw-card-heading">
        <span className={`rw-reward-icon rw-reward-icon--${icon.color}`} aria-hidden="true">{icon.mark}</span>
        <div>
          <h3>{reward.name}</h3>
          <p>{reward.description}</p>
        </div>
      </div>

      <div className="rw-card-details">
        <strong>{reward.cost} points</strong>
        <span className={outOfStock ? "rw-out-of-stock" : undefined}>
          {outOfStock ? "Out of stock" : `${reward.stock} left`}
        </span>
      </div>

      {outOfStock && <p className="rw-unavailable">This reward is currently unavailable.</p>}

      {!outOfStock && !canAfford && (
        <p className="rw-unavailable">You need {shortfall} more points.</p>
      )}

      {!outOfStock && canAfford && !isConfirming && (
        <button type="button" className="oh-button oh-primary rw-redeem" onClick={handleRedeemClick}>
          Redeem
        </button>
      )}

      {!outOfStock && canAfford && isConfirming && (
        <div className="rw-confirm">
          <p>
            Redeem <strong>{reward.name}</strong> for {reward.cost} points? Your
            balance will become {balance - reward.cost}.
          </p>
          <div className="rw-actions">
            <button type="button" className="oh-button" onClick={handleCancel}>Cancel</button>
            <button type="button" className="oh-button oh-primary" onClick={handleConfirm}>
              Confirm redemption
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

// Points + redemption history for one volunteer, newest first, with a type filter.
// Props: transactions (already limited to this volunteer), applications, shifts, events, rewards
function TransactionHistory({ transactions, applications, shifts, events, rewards }) {
  const [typeFilter, setTypeFilter] = useState("all");

  function describe(transaction) {
    if (transaction.type === "redeem") {
      const reward = rewards.find((r) => r.id === transaction.rewardId);
      return `Redeemed: ${reward ? reward.name : "Unknown reward"}`;
    }
    const application = applications.find((a) => a.id === transaction.applicationId);
    const shift = application && shifts.find((s) => s.id === application.shiftId);
    const event = shift && events.find((e) => e.id === shift.eventId);
    if (!shift || !event) return "Shift completion";
    const bonus = getBonusPoints(transaction.amount);
    const bonusText = bonus > 0 ? ` (includes +${bonus} urgent replacement bonus)` : "";
    return `Completed: ${shift.roleName} - ${event.title}${bonusText}`;
  }

  const sorted = [...transactions].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );
  const visible =
    typeFilter === "all" ? sorted : sorted.filter((t) => t.type === typeFilter);

  function handleFilterChange(e) {
    setTypeFilter(e.target.value);
  }

  return (
    <section className="rw-history" aria-labelledby="reward-history-title">
      <div className="rw-history-heading">
        <h2 id="reward-history-title">Points and redemption history</h2>
        <div className="rw-filter">
          <label htmlFor="history-filter">Show</label>
          <select id="history-filter" value={typeFilter} onChange={handleFilterChange}>
            <option value="all">All activity</option>
            <option value="earn">Points earned</option>
            <option value="redeem">Redemptions</option>
          </select>
        </div>
      </div>

      {transactions.length === 0 && (
        <p>No activity yet. Complete a verified shift to earn your first points.</p>
      )}

      {transactions.length > 0 && visible.length === 0 && (
        <p>No {typeFilter === "earn" ? "earned points" : "redemptions"} to show.</p>
      )}

      {visible.length > 0 && (
        <table className="rw-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Description</th>
              <th>Points</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((t) => (
              <tr key={t.id}>
                <td>{formatDateTime(t.createdAt)}</td>
                <td>{describe(t)}</td>
                <td className={t.amount > 0 ? "rw-points-earned" : "rw-points-redeemed"}>{t.amount > 0 ? `+${t.amount}` : t.amount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

// Volunteer > Points & Rewards
// Props:
//   currentUser, applications, shifts, events, rewards, pointTransactions - shared data from App
//   onRedeem - function(rewardId) => { ok, message }
function PointsRewardsPage({
  currentUser,
  applications,
  shifts,
  events,
  rewards,
  pointTransactions,
  onRedeem,
}) {
  const [feedback, setFeedback] = useState(null);

  const myTransactions = pointTransactions.filter((t) => t.userId === currentUser.id);
  const balance = getBalance(pointTransactions, currentUser.id);

  const totalEarned = myTransactions
    .filter((t) => t.type === "earn")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalRedeemed = myTransactions
    .filter((t) => t.type === "redeem")
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  // Approved shifts that are not yet completed: points are expected but not yet awarded.
  const upcomingPoints = applications
    .filter((a) => a.volunteerId === currentUser.id && a.status === "approved")
    .reduce((sum, a) => {
      const shift = shifts.find((s) => s.id === a.shiftId);
      return shift ? sum + getApplicationPoints(a, shift) : sum;
    }, 0);

  function handleRedeem(rewardId) {
    const result = onRedeem(rewardId);
    setFeedback({ type: result.ok ? "success" : "error", message: result.message });
  }

  return (
    <main className="rewards-page">
      <div className="rw-heading">
        <h1>Points &amp; Rewards</h1>
        <p>All rewards are simulated for this prototype.</p>
      </div>

      <FeedbackMessage feedback={feedback} onDismiss={() => setFeedback(null)} />

      <BalanceSummary
        balance={balance}
        totalEarned={totalEarned}
        totalRedeemed={totalRedeemed}
        upcomingPoints={upcomingPoints}
      />

      <section className="rw-catalogue" aria-labelledby="reward-catalogue-title">
        <h2 id="reward-catalogue-title">Available Rewards</h2>
        {rewards.length === 0 ? (
          <p>No rewards are available right now.</p>
        ) : (
          <ul className="rw-grid">
            {rewards.map((reward) => (
              <RewardCard
                key={reward.id}
                reward={reward}
                balance={balance}
                onRedeem={handleRedeem}
              />
            ))}
          </ul>
        )}
      </section>

      <TransactionHistory
        transactions={myTransactions}
        applications={applications}
        shifts={shifts}
        events={events}
        rewards={rewards}
      />
    </main>
  );
}

export default PointsRewardsPage;
