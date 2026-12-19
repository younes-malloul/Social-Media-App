// FollowButton component: toggles following a user through
// POST /api/follows and updates its own label from the response.
import { apiErrorMessage, toggleFollow } from "../api.js";
import { el } from "../utils.js";
import { toast } from "./Toast.js";

export function FollowButton(userId, username, { requireAuth, onToggled } = {}) {
  const button = el(
    "button",
    "bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1 rounded-full text-xs font-semibold shrink-0",
    "Follow"
  );
  button.addEventListener("click", async () => {
    if (requireAuth && !requireAuth()) return;
    button.disabled = true;
    try {
      const response = await toggleFollow(userId);
      const action = response.data.action;
      button.textContent = action === "follow" ? "Following" : "Follow";
      toast(action === "follow" ? `You followed ${username}.` : `You unfollowed ${username}.`);
      if (onToggled) onToggled(action);
    } catch (error) {
      toast(apiErrorMessage(error, "Could not update follow."));
    } finally {
      button.disabled = false;
    }
  });
  return button;
}
