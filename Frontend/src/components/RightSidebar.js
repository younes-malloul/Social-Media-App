// RightSidebar component: the right column on wide screens.
// It shows the logged-in user's summary, suggested users, and a
// short note about the app. Suggested users are real people only:
// the authors of the posts currently loaded in the feed, each with
// a working follow button. Nothing here is invented data.
import { store } from "../state.js";
import { el } from "../utils.js";
import { Avatar } from "./Avatar.js";
import { FollowButton } from "./FollowButton.js";

export function RightSidebar({ openProfile, requireAuth, onLogin }) {
  const aside = el(
    "aside",
    "hidden xl:block w-80 shrink-0 sticky top-0 h-screen p-4 overflow-y-auto"
  );

  function render() {
    aside.replaceChildren();
    const currentUser = store.state.currentUser;

    if (currentUser) {
      const summary = el("div", "border border-slate-700 bg-slate-800 rounded-2xl p-4 mb-4");
      const row = el("button", "flex flex-row items-center gap-3 w-full text-left");
      row.appendChild(Avatar(currentUser.username, "md"));
      const text = el("div", "min-w-0");
      text.appendChild(el("p", "font-semibold text-sm text-white truncate", `@${currentUser.username}`));
      text.appendChild(el("p", "text-xs text-slate-400 truncate", currentUser.email || ""));
      row.appendChild(text);
      row.addEventListener("click", () => openProfile(currentUser.id));
      summary.appendChild(row);
      aside.appendChild(summary);
    } else {
      const loginBox = el("div", "border border-slate-700 bg-slate-800 rounded-2xl p-4 mb-4");
      loginBox.appendChild(el("p", "text-sm text-slate-200 mb-3", "Log in to post, like, comment and follow people."));
      const loginBtn = el(
        "button",
        "w-full bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-sm font-semibold",
        "Login"
      );
      loginBtn.addEventListener("click", onLogin);
      loginBox.appendChild(loginBtn);
      aside.appendChild(loginBox);
    }

    // Suggested users: distinct authors from the loaded feed.
    const box = el("div", "border border-slate-700 bg-slate-800 rounded-2xl p-4 mb-4");
    box.appendChild(el("h2", "font-semibold text-sm text-white mb-3", "Suggested for you"));
    const seen = new Set();
    const authors = [];
    store.state.posts.forEach((post) => {
      if (seen.has(post.user_id)) return;
      seen.add(post.user_id);
      if (currentUser && post.user_id === currentUser.id) return;
      authors.push(post);
    });
    if (authors.length === 0) {
      box.appendChild(el("p", "text-xs text-slate-400", "No suggestions yet. People who post will appear here."));
    }
    authors.slice(0, 5).forEach((post) => {
      const row = el("div", "flex flex-row items-center gap-3 py-2");
      const name = el("button", "flex flex-row items-center gap-3 flex-1 min-w-0 text-left");
      name.appendChild(Avatar(post.username, "sm"));
      name.appendChild(el("span", "text-sm font-semibold text-white truncate", `@${post.username}`));
      name.addEventListener("click", () => openProfile(post.user_id));
      row.appendChild(name);
      row.appendChild(FollowButton(post.user_id, post.username, { requireAuth }));
      box.appendChild(row);
    });
    aside.appendChild(box);

    const info = el("div", "text-xs text-slate-500 leading-relaxed px-1");
    info.appendChild(
      el(
        "p",
        "",
        "Social Media App — pure JavaScript, Tailwind CSS and Axios. No stories, direct messages, search or notifications: the backend does not provide them."
      )
    );
    aside.appendChild(info);
  }

  render();
  return { element: aside, update: render };
}
