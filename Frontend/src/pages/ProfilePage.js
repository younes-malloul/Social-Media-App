// ProfilePage: a user's profile. It shows the ProfileCard header,
// the clickable follower/following lists, and that user's posts
// (filtered from the posts already loaded in the feed).
import { el } from "../utils.js";
import { PostCard } from "../components/PostCard.js";
import { ProfileCard } from "../components/ProfileCard.js";

export function ProfilePage({ openProfile, requireAuth }) {
  const page = el("div", "w-full max-w-xl mx-auto px-3 lg:px-0 py-4 pb-24 lg:pb-8");
  const statusEl = el("p", "text-center text-sm text-slate-400 my-6", "Loading profile...");
  page.appendChild(statusEl);

  function renderUserList(title, users) {
    const list = el("div", "border border-slate-700 bg-slate-800 rounded-2xl p-4 mb-4");
    list.appendChild(el("h3", "text-sm font-semibold text-white mb-2", title));
    if (users.length === 0) {
      list.appendChild(el("p", "text-xs text-slate-400", "Nobody here yet."));
      return list;
    }
    users.forEach((user) => {
      const row = el("div", "flex flex-row items-center gap-2 py-1");
      const name = el("button", "text-sm text-indigo-200 hover:underline", `@${user.username}`);
      name.addEventListener("click", () => openProfile(user.id));
      row.appendChild(name);
      list.appendChild(row);
    });
    return list;
  }

  function render({ user, followers, following, posts, currentUser }) {
    page.replaceChildren();
    let listSlot = null;
    const showList = (title, users) => {
      if (listSlot) listSlot.replaceWith(renderUserList(title, users));
      else {
        listSlot = renderUserList(title, users);
        page.appendChild(listSlot);
      }
    };
    page.appendChild(
      ProfileCard(user, followers, following, {
        currentUser,
        requireAuth,
        onShowFollowers: () => showList("Followers", followers),
        onShowFollowing: () => showList("Following", following),
      })
    );
    const heading = el("h2", "text-sm font-semibold text-white mb-2", "Posts");
    page.appendChild(heading);
    const container = el("div", "w-full");
    page.appendChild(container);
    if (posts.length === 0) {
      container.appendChild(el("p", "text-center text-sm text-slate-400 my-6", "No posts yet."));
      return;
    }
    posts.forEach((post) => {
      container.appendChild(PostCard(post, { openProfile, requireAuth }));
    });
  }

  function setStatus(message) {
    page.replaceChildren();
    page.appendChild(el("p", "text-center text-sm text-slate-400 my-6", message));
  }

  return { element: page, render, setStatus };
}
