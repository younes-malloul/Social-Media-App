// ProfileCard component: the header of a profile page. It shows
// the avatar, username, email, bio, join date, follower and
// following counts, and a follow button for other users. Whether
// the current user already follows this profile is decided from
// the followers list, exactly as the backend returns it.
import { el } from "../utils.js";
import { Avatar } from "./Avatar.js";
import { FollowButton } from "./FollowButton.js";

export function ProfileCard(user, followers, following, { currentUser, requireAuth, onShowFollowers, onShowFollowing }) {
  const card = el("div", "border border-slate-700 bg-slate-800 rounded-2xl p-4 mb-4");
  const top = el("div", "flex flex-row items-start gap-4");
  top.appendChild(Avatar(user.username, "lg"));
  const info = el("div", "min-w-0 flex-1");
  info.appendChild(el("p", "font-bold text-lg text-white truncate", `@${user.username}`));
  if (user.email) info.appendChild(el("p", "text-sm text-slate-400 truncate", user.email));
  if (user.bio) info.appendChild(el("p", "text-sm text-slate-200 mt-2 whitespace-pre-wrap break-words", user.bio));
  if (user.created_at) {
    const joined = new Date(user.created_at.replace(" ", "T"));
    info.appendChild(
      el("p", "text-xs text-slate-500 mt-2", `Joined ${joined.toLocaleDateString()}`)
    );
  }
  top.appendChild(info);
  card.appendChild(top);

  const counts = el("div", "flex flex-row gap-4 mt-4 text-sm");
  const followersBtn = el(
    "button",
    "text-slate-300 hover:text-white",
    `${followers.length} followers`
  );
  followersBtn.addEventListener("click", () => onShowFollowers && onShowFollowers());
  const followingBtn = el(
    "button",
    "text-slate-300 hover:text-white",
    `${following.length} following`
  );
  followingBtn.addEventListener("click", () => onShowFollowing && onShowFollowing());
  counts.appendChild(followersBtn);
  counts.appendChild(followingBtn);
  card.appendChild(counts);

  if (currentUser && currentUser.id !== user.id) {
    const followWrap = el("div", "mt-4");
    const button = FollowButton(user.id, user.username, { requireAuth });
    const alreadyFollowing = followers.some((f) => f.id === currentUser.id);
    if (alreadyFollowing) button.textContent = "Following";
    followWrap.appendChild(button);
    card.appendChild(followWrap);
  }
  return card;
}
