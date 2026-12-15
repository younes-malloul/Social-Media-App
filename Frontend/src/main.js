import "./style.css";
import {
  apiErrorMessage,
  clearSession,
  createComment,
  createPost,
  deleteComment,
  deletePost,
  getComments,
  getFollowers,
  getFollowing,
  getPost,
  getPosts,
  getStoredUser,
  getToken,
  getUser,
  login,
  logout,
  register,
  saveSession,
  toggleFollow,
  toggleLike,
  updatePost,
} from "./api.js";

// ---------- helpers ----------

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

function relativeTime(value) {
  if (!value) return "";
  const date = new Date(value.replace(" ", "T"));
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (Number.isNaN(seconds) || seconds < 0) return "just now";
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} d ago`;
  return date.toLocaleDateString();
}

let toastTimer = null;
function toast(message) {
  const toastEl = document.getElementById("toast");
  toastEl.textContent = message;
  toastEl.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add("hidden"), 3500);
}

function showError(message) {
  toast(message);
}

// ---------- state ----------

let currentUser = getStoredUser();
let currentView = "home";
let profileUserId = null;
let allPosts = [];
const commentCounts = new Map();
const likeTotals = new Map();

// ---------- nav / views ----------

const pages = document.querySelectorAll(".nav-page");
const activePageBtnClass = ["text-indigo-300", "font-semibold", "bg-[rgb(79,57,246,0.4)]"];
const inactivePageBtnClass = ["text-indigo-50"];

function setActiveNav(button) {
  pages.forEach((p) => {
    p.classList.remove(...activePageBtnClass);
    p.classList.add(...inactivePageBtnClass);
  });
  button.classList.add(...activePageBtnClass);
  button.classList.remove(...inactivePageBtnClass);
}

function showView(view) {
  currentView = view;
  document.getElementById("homeView").classList.toggle("hidden", view !== "home");
  document.getElementById("profileView").classList.toggle("hidden", view !== "profile");
  if (view === "home") {
    setActiveNav(document.getElementById("navHome"));
  } else {
    setActiveNav(document.getElementById("navProfile"));
  }
}

function updateNav() {
  const loggedIn = Boolean(getToken() && currentUser);
  document.getElementById("loginBtn").classList.toggle("hidden", loggedIn);
  document.getElementById("registerBtn").classList.toggle("hidden", loggedIn);
  document.getElementById("logoutBtn").classList.toggle("hidden", !loggedIn);
  const navUser = document.getElementById("navUser");
  navUser.classList.toggle("hidden", !loggedIn);
  navUser.textContent = loggedIn ? `@${currentUser.username}` : "";
  document.getElementById("createPostHint").classList.toggle("hidden", loggedIn);
}

function requireAuth() {
  if (getToken() && currentUser) return true;
  toast("Please log in first.");
  openAuth("login");
  return false;
}

// ---------- auth modal ----------

let authMode = "login";

function openAuth(mode) {
  authMode = mode;
  document.getElementById("authTitle").textContent = mode === "register" ? "Register" : "Login";
  document.getElementById("authUsernameWrap").classList.toggle("hidden", mode !== "register");
  document.getElementById("authSwitchBtn").textContent =
    mode === "register" ? "Log in instead" : "Create an account instead";
  document.getElementById("authError").classList.add("hidden");
  document.getElementById("authModal").classList.remove("hidden");
}

function closeAuth() {
  document.getElementById("authModal").classList.add("hidden");
  document.getElementById("authForm").reset();
}

async function handleAuthSubmit(event) {
  event.preventDefault();
  const email = document.getElementById("authEmail").value.trim();
  const password = document.getElementById("authPassword").value;
  const errorEl = document.getElementById("authError");
  try {
    if (authMode === "register") {
      const username = document.getElementById("authUsername").value.trim();
      if (!username) throw new Error("Username is required.");
      if (password.length < 8) throw new Error("Password must be at least 8 characters.");
      await register({ username, email, password });
      toast("Account created. Please log in.");
      openAuth("login");
      return;
    }
    const response = await login({ email, password });
    const data = response.data.data;
    saveSession(data.token, data.user);
    currentUser = data.user;
    updateNav();
    closeAuth();
    toast(`Welcome back, ${data.user.username}.`);
    loadFeed();
  } catch (error) {
    errorEl.textContent = error.message || apiErrorMessage(error, "Login failed.");
    errorEl.classList.remove("hidden");
  }
}

async function handleLogout() {
  try {
    await logout();
  } catch {
    // The token may already be expired; clear the local session anyway.
  }
  clearSession();
  currentUser = null;
  updateNav();
  toast("Logged out.");
  loadFeed();
}

window.addEventListener("auth:expired", () => {
  currentUser = null;
  updateNav();
  toast("Your session expired. Please log in again.");
});

// ---------- feed ----------

async function loadFeed() {
  const statusEl = document.getElementById("postsStatus");
  const container = document.getElementById("posts");
  statusEl.textContent = "Loading posts...";
  statusEl.classList.remove("hidden");
  try {
    const response = await getPosts();
    const posts = response.data.data || [];
    allPosts = posts;
    container.replaceChildren();
    if (posts.length === 0) {
      statusEl.textContent = "No posts yet. Be the first to post.";
      return;
    }
    statusEl.classList.add("hidden");
    posts.forEach((post) => {
      container.appendChild(renderPost(post));
      loadCommentCount(post.id);
    });
  } catch (error) {
    statusEl.textContent = apiErrorMessage(error, "Could not load posts.");
  }
}

async function loadCommentCount(postId) {
  try {
    const response = await getComments(postId);
    const count = response.data.count ?? (response.data.data || []).length;
    commentCounts.set(postId, count);
    const countEl = document.querySelector(`[data-comment-count="${postId}"]`);
    if (countEl) countEl.textContent = `(${count}) comments`;
  } catch {
    // Comment counts are not critical; leave the default text.
  }
}

function followButton(userId, username) {
  const button = el(
    "button",
    "bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1 rounded-md text-xs",
    "Follow"
  );
  button.addEventListener("click", async () => {
    if (!requireAuth()) return;
    button.disabled = true;
    try {
      const response = await toggleFollow(userId);
      const action = response.data.action;
      button.textContent = action === "follow" ? "Following" : "Follow";
      toast(action === "follow" ? `You followed ${username}.` : `You unfollowed ${username}.`);
    } catch (error) {
      showError(apiErrorMessage(error, "Could not update follow."));
    } finally {
      button.disabled = false;
    }
  });
  return button;
}

function renderPost(post) {
  const card = el(
    "div",
    "lg:w-[50%] w-full border rounded-md text-white border-solid border-indigo-500 duration-300 bg-slate-800 my-6 mx-auto"
  );

  const header = el("div", "flex flex-row items-center gap-2 px-4 rounded-b-sm bg-[rgb(79,57,246,0.4)] py-1");
  const photoWrap = el(
    "div",
    "w-6 h-6 p-0 rounded-full border border-indigo-500 overflow-hidden flex items-center justify-center hover:scale-110 transition-transform"
  );
  const photo = el("img", "w-8 h-8 object-cover m-0");
  photo.src = "./assets/user_photo.png";
  photo.alt = "profile";
  photoWrap.appendChild(photo);
  header.appendChild(photoWrap);
  const name = el("button", "font-semibold text-sm text-indigo-200 hover:underline", `@${post.username}`);
  name.addEventListener("click", () => openProfile(post.user_id));
  header.appendChild(name);
  header.appendChild(el("span", "flex-1"));

  if (currentUser && post.user_id !== currentUser.id) {
    header.appendChild(followButton(post.user_id, post.username));
  }
  card.appendChild(header);

  const body = el("div", "p-2");
  if (post.image_url) {
    const imgWrap = el("div", "w-full");
    const img = el("img", "w-full rounded-sm");
    img.src = post.image_url;
    img.alt = "";
    img.addEventListener("error", () => imgWrap.classList.add("hidden"));
    imgWrap.appendChild(img);
    body.appendChild(imgWrap);
  }
  body.appendChild(el("h6", "text-xs text-indigo-700 mb-3", relativeTime(post.created_at)));
  const contentEl = el("p", "text-sm px-2", post.content);
  body.appendChild(contentEl);
  body.appendChild(el("hr", "text-indigo-500 my-3"));

  // Actions row: like, comments, edit, delete
  const actions = el("div", "flex flex-row items-center gap-3 px-2 flex-wrap");
  const likeBtn = el(
    "button",
    "bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1 rounded-md text-xs",
    "Like"
  );
  const likeCount = el("span", "text-sm", "");
  likeBtn.addEventListener("click", async () => {
    if (!requireAuth()) return;
    likeBtn.disabled = true;
    try {
      const response = await toggleLike(post.id);
      const total = response.data.total_likes;
      likeTotals.set(post.id, total);
      likeCount.textContent = `${total} likes`;
      likeBtn.textContent = response.data.action === "liked" ? "Liked" : "Like";
    } catch (error) {
      showError(apiErrorMessage(error, "Could not update like."));
    } finally {
      likeBtn.disabled = false;
    }
  });
  actions.appendChild(likeBtn);
  actions.appendChild(likeCount);

  const commentsBtn = el(
    "button",
    "text-sm text-indigo-300 hover:text-indigo-200",
    `(${commentCounts.get(post.id) ?? 0}) comments`
  );
  commentsBtn.dataset.commentCount = String(post.id);
  const commentsSection = el("div", "hidden mt-3");
  commentsBtn.addEventListener("click", () => {
    const hidden = commentsSection.classList.toggle("hidden");
    if (!hidden) loadComments(post.id, commentsSection);
  });
  actions.appendChild(commentsBtn);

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
        allPosts = allPosts.filter((p) => p.id !== post.id);
        toast("Post deleted.");
      } catch (error) {
        showError(apiErrorMessage(error, "Could not delete post."));
      }
    });
    actions.appendChild(deleteBtn);
  }
  body.appendChild(actions);
  body.appendChild(commentsSection);
  card.appendChild(body);
  return card;
}

function startEditPost(post, card, contentEl) {
  const body = contentEl.parentElement;
  const form = el("form", "px-2 mt-2");
  const input = el("textarea", "w-full rounded-md bg-slate-900 border border-slate-700 text-white text-sm p-2 mb-2");
  input.rows = 3;
  input.maxLength = 1000;
  input.value = post.content;
  form.appendChild(input);
  const saveBtn = el(
    "button",
    "bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1 rounded-md text-xs mr-2",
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
      showError(apiErrorMessage(error, "Could not update post."));
    }
  });
  contentEl.classList.add("hidden");
  body.insertBefore(form, contentEl.nextSibling);
}

// ---------- create post ----------

async function handleCreatePost(event) {
  event.preventDefault();
  if (!requireAuth()) return;
  const contentInput = document.getElementById("postContent");
  const imageInput = document.getElementById("postImageUrl");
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
    const response = await createPost({
      content,
      image_url: imageUrl || undefined,
    });
    const postId = response.data.post_id;
    const fresh = await getPost(postId);
    const post = fresh.data.data;
    allPosts = [post, ...allPosts];
    const container = document.getElementById("posts");
    document.getElementById("postsStatus").classList.add("hidden");
    container.prepend(renderPost(post));
    loadCommentCount(post.id);
    contentInput.value = "";
    imageInput.value = "";
    document.getElementById("postContentCount").textContent = "0 / 1000";
    toast("Post created.");
  } catch (error) {
    showError(apiErrorMessage(error, "Could not create post."));
  }
}

// ---------- comments ----------

async function loadComments(postId, section) {
  section.replaceChildren();
  const status = el("p", "text-xs text-indigo-300", "Loading comments...");
  section.appendChild(status);
  try {
    const response = await getComments(postId);
    const comments = response.data.data || [];
    commentCounts.set(postId, response.data.count ?? comments.length);
    const countEl = document.querySelector(`[data-comment-count="${postId}"]`);
    if (countEl) countEl.textContent = `(${comments.length}) comments`;
    section.replaceChildren();
    if (comments.length === 0) {
      section.appendChild(el("p", "text-xs text-indigo-300", "No comments yet."));
    }
    comments.forEach((comment) => section.appendChild(renderComment(comment, section)));
    section.appendChild(renderCommentForm(postId, section));
  } catch (error) {
    status.textContent = apiErrorMessage(error, "Could not load comments.");
  }
}

function renderComment(comment, section) {
  const wrap = el("div", "border-t border-slate-700 py-2");
  const head = el("div", "flex flex-row items-center gap-2");
  head.appendChild(el("span", "font-semibold text-xs text-indigo-200", `@${comment.username}`));
  head.appendChild(el("span", "text-xs text-indigo-700", relativeTime(comment.created_at)));
  if (currentUser && comment.user_id === currentUser.id) {
    const deleteBtn = el("button", "text-xs text-red-400 hover:text-red-300 ml-auto", "Delete");
    deleteBtn.addEventListener("click", async () => {
      try {
        await deleteComment(comment.id);
        wrap.remove();
        toast("Comment deleted.");
      } catch (error) {
        showError(apiErrorMessage(error, "Could not delete comment."));
      }
    });
    head.appendChild(deleteBtn);
  }
  wrap.appendChild(head);
  wrap.appendChild(el("p", "text-sm px-1 mt-1", comment.comment_text));
  return wrap;
}

function renderCommentForm(postId, section) {
  const form = el("form", "flex flex-row gap-2 mt-2");
  const input = el("input", "flex-1 rounded-md bg-slate-900 border border-slate-700 text-white text-sm p-2");
  input.type = "text";
  input.maxLength = 1000;
  input.placeholder = "Write a comment...";
  const submit = el(
    "button",
    "bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1 rounded-md text-xs",
    "Comment"
  );
  submit.type = "submit";
  form.appendChild(input);
  form.appendChild(submit);
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!requireAuth()) return;
    const text = input.value.trim();
    if (!text) {
      toast("Comment text is required.");
      return;
    }
    try {
      await createComment({ post_id: postId, comment_text: text });
      input.value = "";
      loadComments(postId, section);
      toast("Comment added.");
    } catch (error) {
      showError(apiErrorMessage(error, "Could not add comment."));
    }
  });
  return form;
}

// ---------- profile ----------

async function openProfile(userId) {
  profileUserId = userId;
  showView("profile");
  document.getElementById("profileList").replaceChildren();
  document.getElementById("profilePosts").replaceChildren();
  document.getElementById("profilePostsStatus").textContent = "Loading profile...";
  try {
    const [userRes, followersRes, followingRes] = await Promise.all([
      getUser(userId),
      getFollowers(userId),
      getFollowing(userId),
    ]);
    const user = userRes.data.data;
    const followers = followersRes.data.data || [];
    const following = followingRes.data.data || [];
    document.getElementById("profileUsername").textContent = `@${user.username}`;
    document.getElementById("profileEmail").textContent = user.email || "";
    document.getElementById("profileBio").textContent = user.bio || "";
    document.getElementById("profileCreated").textContent = user.created_at
      ? `Joined ${new Date(user.created_at.replace(" ", "T")).toLocaleDateString()}`
      : "";
    const followersBtn = document.getElementById("profileFollowersBtn");
    const followingBtn = document.getElementById("profileFollowingBtn");
    followersBtn.textContent = `${followers.length} followers`;
    followingBtn.textContent = `${following.length} following`;
    followersBtn.onclick = () => renderUserList("Followers", followers);
    followingBtn.onclick = () => renderUserList("Following", following);

    const followBtn = document.getElementById("profileFollowBtn");
    const isSelf = currentUser && currentUser.id === userId;
    followBtn.classList.toggle("hidden", isSelf || !currentUser);
    if (!isSelf && currentUser) {
      const alreadyFollowing = followers.some((f) => f.id === currentUser.id);
      followBtn.textContent = alreadyFollowing ? "Following" : "Follow";
      followBtn.onclick = async () => {
        try {
          const response = await toggleFollow(userId);
          followBtn.textContent = response.data.action === "follow" ? "Following" : "Follow";
          openProfile(userId);
        } catch (error) {
          showError(apiErrorMessage(error, "Could not update follow."));
        }
      };
    }

    const userPosts = allPosts.filter((p) => p.user_id === userId);
    const container = document.getElementById("profilePosts");
    if (userPosts.length === 0) {
      // The feed may not have loaded yet; fetch it once.
      if (allPosts.length === 0) {
        await loadFeed();
      }
      const refreshed = allPosts.filter((p) => p.user_id === userId);
      if (refreshed.length === 0) {
        document.getElementById("profilePostsStatus").textContent = "No posts yet.";
        return;
      }
      refreshed.forEach((post) => container.appendChild(renderPost(post)));
    } else {
      userPosts.forEach((post) => container.appendChild(renderPost(post)));
    }
    document.getElementById("profilePostsStatus").textContent = "";
  } catch (error) {
    document.getElementById("profilePostsStatus").textContent = apiErrorMessage(
      error,
      "Could not load profile."
    );
  }
}

function renderUserList(title, users) {
  const list = document.getElementById("profileList");
  list.replaceChildren();
  list.appendChild(el("h3", "text-sm font-semibold text-white mb-2", title));
  if (users.length === 0) {
    list.appendChild(el("p", "text-xs text-indigo-300", "Nobody here yet."));
    return;
  }
  users.forEach((user) => {
    const row = el("div", "flex flex-row items-center gap-2 py-1");
    const name = el("button", "text-sm text-indigo-200 hover:underline", `@${user.username}`);
    name.addEventListener("click", () => openProfile(user.id));
    row.appendChild(name);
    list.appendChild(row);
  });
}

// ---------- wiring ----------

document.getElementById("navHome").addEventListener("click", (event) => {
  event.preventDefault();
  showView("home");
});

document.getElementById("navProfile").addEventListener("click", (event) => {
  event.preventDefault();
  if (!requireAuth()) return;
  openProfile(currentUser.id);
});

document.getElementById("loginBtn").addEventListener("click", () => openAuth("login"));
document.getElementById("registerBtn").addEventListener("click", () => openAuth("register"));
document.getElementById("logoutBtn").addEventListener("click", handleLogout);
document.getElementById("authCloseBtn").addEventListener("click", closeAuth);
document.getElementById("authModal").addEventListener("click", (event) => {
  if (event.target.id === "authModal") closeAuth();
});
document.getElementById("authSwitchBtn").addEventListener("click", () => {
  openAuth(authMode === "register" ? "login" : "register");
});
document.getElementById("authForm").addEventListener("submit", handleAuthSubmit);
document.getElementById("createPostForm").addEventListener("submit", handleCreatePost);
document.getElementById("postContent").addEventListener("input", (event) => {
  document.getElementById("postContentCount").textContent = `${event.target.value.length} / 1000`;
});

updateNav();
showView("home");
loadFeed();
