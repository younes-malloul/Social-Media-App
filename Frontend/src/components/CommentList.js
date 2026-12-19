// CommentList component: loads the comments of one post through
// GET /api/posts/{id}/comments, renders them, and provides the form
// to add a comment through POST /api/comments. A comment can only be
// deleted by its own author, through DELETE /api/comments/{id}.
import {
  apiErrorMessage,
  createComment,
  deleteComment,
  getComments,
} from "../api.js";
import { store } from "../state.js";
import { el, relativeTime } from "../utils.js";
import { toast } from "./Toast.js";

function renderComment(comment, section, postId) {
  const wrap = el("div", "border-t border-slate-700 py-2");
  const head = el("div", "flex flex-row items-center gap-2");
  head.appendChild(el("span", "font-semibold text-xs text-indigo-200", `@${comment.username}`));
  head.appendChild(el("span", "text-xs text-slate-500", relativeTime(comment.created_at)));
  const currentUser = store.state.currentUser;
  if (currentUser && comment.user_id === currentUser.id) {
    const deleteBtn = el("button", "text-xs text-red-400 hover:text-red-300 ml-auto", "Delete");
    deleteBtn.addEventListener("click", async () => {
      try {
        await deleteComment(comment.id);
        wrap.remove();
        store.state.commentCounts.set(postId, (store.state.commentCounts.get(postId) ?? 1) - 1);
        toast("Comment deleted.");
      } catch (error) {
        toast(apiErrorMessage(error, "Could not delete comment."));
      }
    });
    head.appendChild(deleteBtn);
  }
  wrap.appendChild(head);
  wrap.appendChild(el("p", "text-sm px-1 mt-1 text-slate-200", comment.comment_text));
  return wrap;
}

function renderCommentForm(postId, section, requireAuth) {
  const form = el("form", "flex flex-row gap-2 mt-2");
  const input = el(
    "input",
    "flex-1 rounded-full bg-slate-900 border border-slate-700 text-white text-sm px-3 py-1.5"
  );
  input.type = "text";
  input.maxLength = 1000;
  input.placeholder = "Write a comment...";
  const submit = el(
    "button",
    "bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1 rounded-full text-xs font-semibold",
    "Comment"
  );
  submit.type = "submit";
  form.appendChild(input);
  form.appendChild(submit);
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (requireAuth && !requireAuth()) return;
    const text = input.value.trim();
    if (!text) {
      toast("Comment text is required.");
      return;
    }
    try {
      await createComment({ post_id: postId, comment_text: text });
      input.value = "";
      loadComments(postId, section, requireAuth);
      toast("Comment added.");
    } catch (error) {
      toast(apiErrorMessage(error, "Could not add comment."));
    }
  });
  return form;
}

export async function loadComments(postId, section, requireAuth) {
  section.replaceChildren();
  const status = el("p", "text-xs text-slate-400", "Loading comments...");
  section.appendChild(status);
  try {
    const response = await getComments(postId);
    const comments = response.data.data || [];
    store.state.commentCounts.set(postId, response.data.count ?? comments.length);
    const countEl = document.querySelector(`[data-comment-count="${postId}"]`);
    if (countEl) countEl.textContent = `${comments.length}`;
    section.replaceChildren();
    if (comments.length === 0) {
      section.appendChild(el("p", "text-xs text-slate-400", "No comments yet."));
    }
    comments.forEach((comment) => section.appendChild(renderComment(comment, section, postId)));
    section.appendChild(renderCommentForm(postId, section, requireAuth));
  } catch (error) {
    status.textContent = apiErrorMessage(error, "Could not load comments.");
  }
}
