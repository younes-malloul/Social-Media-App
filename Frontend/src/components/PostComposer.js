// PostComposer component: the X-style composer at the top of the
// feed. It creates a post through POST /api/posts and, once the
// server returns the new post id, fetches the full post through
// GET /api/posts/{id} so the new card shows the author and the time.
import { apiErrorMessage, createPost, getPost } from "../api.js";
import { store } from "../state.js";
import { el } from "../utils.js";
import { Avatar } from "./Avatar.js";
import { toast } from "./Toast.js";

export function PostComposer({ requireAuth, onCreated }) {
  const box = el(
    "div",
    "border border-slate-700 bg-slate-800 rounded-2xl p-4 mb-4"
  );

  const form = el("form", "");
  const topRow = el("div", "flex flex-row gap-3");
  const currentUser = store.state.currentUser;
  const avatar = Avatar(currentUser ? currentUser.username : "?", "md");
  topRow.appendChild(avatar);

  const fields = el("div", "flex-1 min-w-0");
  const contentInput = el(
    "textarea",
    "w-full rounded-md bg-slate-900 border border-slate-700 text-white text-sm p-2 mb-2 resize-y"
  );
  contentInput.rows = 3;
  contentInput.maxLength = 1000;
  contentInput.placeholder = "What is on your mind?";
  fields.appendChild(contentInput);

  const imageInput = el(
    "input",
    "w-full rounded-md bg-slate-900 border border-slate-700 text-white text-sm p-2 mb-2"
  );
  imageInput.type = "url";
  imageInput.maxLength = 255;
  imageInput.placeholder = "Image URL (optional, https://...)";
  fields.appendChild(imageInput);

  const bottomRow = el("div", "flex flex-row justify-between items-center");
  const count = el("span", "text-xs text-slate-500", "0 / 1000");
  contentInput.addEventListener("input", () => {
    count.textContent = `${contentInput.value.length} / 1000`;
  });
  const submit = el(
    "button",
    "bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-1.5 rounded-full text-sm font-semibold",
    "Post"
  );
  submit.type = "submit";
  bottomRow.appendChild(count);
  bottomRow.appendChild(submit);
  fields.appendChild(bottomRow);
  topRow.appendChild(fields);
  form.appendChild(topRow);

  const hint = el(
    "p",
    "text-xs text-indigo-300 mt-2",
    "Log in to create a post."
  );
  hint.classList.toggle("hidden", store.isLoggedIn());

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!requireAuth()) return;
    const content = contentInput.value.trim();
    if (!content) {
      toast("Post content is required.");
      return;
    }
    const imageUrl = imageInput.value.trim();
    if (imageUrl && !imageUrl.startsWith("https://") && !imageUrl.startsWith("http://")) {
      toast("Image URL must start with http:// or https://.");
      return;
    }
    try {
      const response = await createPost({ content, image_url: imageUrl || undefined });
      const fresh = await getPost(response.data.post_id);
      const post = fresh.data.data;
      contentInput.value = "";
      imageInput.value = "";
      count.textContent = "0 / 1000";
      toast("Post created.");
      if (onCreated) onCreated(post);
    } catch (error) {
      toast(apiErrorMessage(error, "Could not create post."));
    }
  });

  box.appendChild(form);
  box.appendChild(hint);

  // Keep the hint and the avatar in sync when the session changes.
  box.updateAuth = () => {
    hint.classList.toggle("hidden", store.isLoggedIn());
    const user = store.state.currentUser;
    avatar.textContent = user ? user.username.slice(0, 2).toUpperCase() : "?";
  };
  return box;
}
