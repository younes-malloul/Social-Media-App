// PostCard component: one Instagram-style post card. Header with
// avatar and username (clickable to the profile), image when the post
// has an image_url, content, time, and an action row: like through
// POST /api/likes (the total comes back in the response), comments
// with their count, a follow button for other authors, and
// edit/delete buttons only on the author's own posts.
import {
  apiErrorMessage,
  deletePost,
  getComments,
  toggleLike,
  updatePost,
} from "../api.js";
import { store } from "../state.js";
import { el, relativeTime } from "../utils.js";
import { Avatar } from "./Avatar.js";
import { loadComments } from "./CommentList.js";
import { FollowButton } from "./FollowButton.js";
import { toast } from "./Toast.js";

export function PostCard(post, { openProfile, requireAuth, onDeleted } = {}) {
  const currentUser = store.state.currentUser;
  const card = el(
    "article",
    "border border-slate-700 bg-slate-800 rounded-2xl mb-4 overflow-hidden"
  );

  // Header: avatar, username, time, follow button.
  const header = el("div", "flex flex-row items-center gap-3 px-4 py-3");
  header.appendChild(Avatar(post.username, "md"));
  const headText = el("div", "flex flex-col min-w-0");
  const name = el(
    "button",
    "font-semibold text-sm text-white hover:underline text-left truncate",
    `@${post.username}`
  );
  name.addEventListener("click", () => openProfile && openProfile(post.user_id));
  headText.appendChild(name);
  headText.appendChild(el("span", "text-xs text-slate-500", relativeTime(post.created_at)));
  header.appendChild(headText);
  header.appendChild(el("span", "flex-1"));
  if (currentUser && post.user_id !== currentUser.id) {
    header.appendChild(FollowButton(post.user_id, post.username, { requireAuth }));
  }
  card.appendChild(header);

  // Body: image, then content.
  const body = el("div", "px-4 pb-3");
  if (post.image_url) {
    const imgWrap = el("div", "w-full mb-3");
    const img = el("img", "w-full rounded-xl object-cover");
    img.src = post.image_url;
    img.alt = "";
    img.addEventListener("error", () => imgWrap.classList.add("hidden"));
    imgWrap.appendChild(img);
    body.appendChild(imgWrap);
  }
  const contentEl = el("p", "text-sm text-slate-100 whitespace-pre-wrap break-words", post.content);
  body.appendChild(contentEl);

  // Action row: like, comments, edit, delete.
  const actions = el("div", "flex flex-row items-center gap-4 px-4 pb-3 flex-wrap");
  const likeBtn = el(
    "button",
    "text-sm font-semibold text-slate-300 hover:text-white",
    "Like"
  );
  const likeCount = el("span", "text-sm text-slate-400", "");
  const knownTotal = store.state.likeTotals.get(post.id);
  if (knownTotal !== undefined) likeCount.textContent = `${knownTotal} likes`;
  likeBtn.addEventListener("click", async () => {
    if (!requireAuth()) return;
    likeBtn.disabled = true;
    try {
      const response = await toggleLike(post.id);
      const total = response.data.total_likes;
      store.state.likeTotals.set(post.id, total);
      likeCount.textContent = `${total} likes`;
      likeBtn.textContent = response.data.action === "liked" ? "Liked" : "Like";
    } catch (error) {
      toast(apiErrorMessage(error, "Could not update like."));
    } finally {
      likeBtn.disabled = false;
    }
  });
  actions.appendChild(likeBtn);
  actions.appendChild(likeCount);

  const commentsBtn = el(
    "button",
    "text-sm text-slate-300 hover:text-white",
    "Comments"
  );
  const commentCount = el("span", "text-sm text-slate-400", "");
  commentCount.dataset.commentCount = String(post.id);
  const knownCount = store.state.commentCounts.get(post.id);
  if (knownCount !== undefined) commentCount.textContent = `${knownCount}`;
  const commentsSection = el("div", "hidden mt-3");
  commentsBtn.addEventListener("click", () => {
    const hidden = commentsSection.classList.toggle("hidden");
    if (!hidden) loadComments(post.id, commentsSection, requireAuth);
  });
  actions.appendChild(commentsBtn);
  actions.appendChild(commentCount);

  if (currentUser && post.user_id === currentUser.id) {
    const editBtn = el(
      "button",
      "text-sm text-indigo-300 hover:text-indigo-200 ml-auto",
      "Edit"
    );
    editBtn.addEventListener("click", () => startEditPost(post, card, contentEl));
    actions.appendChild(editBtn);
    const deleteBtn = el("button", "text-sm text-red-400 hover:text-red-300", "Delete");
    deleteBtn.addEventListener("click", async () => {
      if (!window.confirm("Delete this post?")) return;
      try {
        await deletePost(post.id);
        card.remove();
        store.setState({
          posts: store.state.posts.filter((p) => p.id !== post.id),
        });
        toast("Post deleted.");
        if (onDeleted) onDeleted(post);
      } catch (error) {
        toast(apiErrorMessage(error, "Could not delete post."));
      }
    });
    actions.appendChild(deleteBtn);
  }
  body.appendChild(actions);
  body.appendChild(commentsSection);
  card.appendChild(body);

  // Load the comment count in the background; it is not critical.
  loadCommentCount(post.id);
  return card;
}

async function loadCommentCount(postId) {
  try {
    const response = await getComments(postId);
    const count = response.data.count ?? (response.data.data || []).length;
    store.state.commentCounts.set(postId, count);
    const countEl = document.querySelector(`[data-comment-count="${postId}"]`);
    if (countEl) countEl.textContent = `${count}`;
  } catch {
    // Comment counts are not critical; leave the default text.
  }
}

function startEditPost(post, card, contentEl) {
  const body = contentEl.parentElement;
  const form = el("form", "px-4 mt-2");
  const input = el(
    "textarea",
    "w-full rounded-md bg-slate-900 border border-slate-700 text-white text-sm p-2 mb-2"
  );
  input.rows = 3;
  input.maxLength = 1000;
  input.value = post.content;
  form.appendChild(input);
  const saveBtn = el(
    "button",
    "bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1 rounded-full text-xs font-semibold mr-2",
    "Save"
  );
  saveBtn.type = "submit";
  const cancelBtn = el("button", "text-sm text-indigo-300 hover:text-indigo-200", "Cancel");
  cancelBtn.type = "button";
  cancelBtn.addEventListener("click", () => {
    form.remove();
    contentEl.classList.remove("hidden");
  });
  form.appendChild(saveBtn);
  form.appendChild(cancelBtn);
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const content = input.value.trim();
    if (!content) {
      toast("Post content is required.");
      return;
    }
    try {
      await updatePost(post.id, { content });
      post.content = content;
      contentEl.textContent = content;
      form.remove();
      contentEl.classList.remove("hidden");
      toast("Post updated.");
    } catch (error) {
      toast(apiErrorMessage(error, "Could not update post."));
    }
  });
  contentEl.classList.add("hidden");
  body.insertBefore(form, contentEl.nextSibling);
}
