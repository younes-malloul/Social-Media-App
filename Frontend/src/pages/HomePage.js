// HomePage: the centre feed. It holds the PostComposer at the
// top and the list of PostCards below it, plus a status line for
// loading, empty and error states.
import { el } from "../utils.js";
import { PostCard } from "../components/PostCard.js";
import { PostComposer } from "../components/PostComposer.js";

export function HomePage({ requireAuth, openProfile, onPostCreated, onPostDeleted }) {
  const page = el("div", "w-full max-w-xl mx-auto px-3 lg:px-0 py-4 pb-24 lg:pb-8");

  const composer = PostComposer({ requireAuth, onCreated: onPostCreated });
  page.appendChild(composer);

  const postsContainer = el("div", "w-full");
  page.appendChild(postsContainer);

  const statusEl = el("p", "text-center text-sm text-slate-400 my-6", "Loading posts...");
  page.appendChild(statusEl);

  function renderPosts(posts) {
    postsContainer.replaceChildren();
    if (posts.length === 0) {
      statusEl.textContent = "No posts yet. Be the first to post.";
      statusEl.classList.remove("hidden");
      return;
    }
    statusEl.classList.add("hidden");
    posts.forEach((post) => {
      postsContainer.appendChild(PostCard(post, { openProfile, requireAuth, onDeleted: onPostDeleted }));
    });
  }

  function setStatus(message) {
    statusEl.textContent = message;
    statusEl.classList.remove("hidden");
  }

  function prependPost(post) {
    statusEl.classList.add("hidden");
    postsContainer.prepend(PostCard(post, { openProfile, requireAuth, onDeleted: onPostDeleted }));
  }

  return {
    element: page,
    renderPosts,
    setStatus,
    prependPost,
    updateAuth: () => composer.updateAuth(),
  };
}
