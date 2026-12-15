import axios from "axios";

// Base URL of the PHP backend (Backend/public). Override it with
// VITE_API_URL in Frontend/.env, e.g. VITE_API_URL=http://localhost:8000
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000",
  headers: { "Content-Type": "application/json" },
});

const TOKEN_KEY = "sma_token";
const USER_KEY = "sma_user";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  if (user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      clearSession();
      window.dispatchEvent(new CustomEvent("auth:expired"));
    }
    return Promise.reject(error);
  }
);

function apiErrorMessage(error, fallback) {
  if (error.response && error.response.data && error.response.data.message) {
    return error.response.data.message;
  }
  if (error.request) {
    return "Could not reach the server. Check that the backend is running.";
  }
  return fallback || "Something went wrong.";
}

export { apiErrorMessage };

// Auth
export function register(data) {
  return api.post("/api/register", data);
}

export function login(data) {
  return api.post("/api/login", data);
}

export function logout() {
  return api.post("/api/logout");
}

// Posts
export function getPosts(limit) {
  return api.get("/api/posts", { params: limit ? { limit } : {} });
}

export function getPost(id) {
  return api.get(`/api/posts/${id}`);
}

export function createPost(data) {
  return api.post("/api/posts", data);
}

export function updatePost(id, data) {
  return api.put(`/api/posts/${id}`, data);
}

export function deletePost(id) {
  return api.delete(`/api/posts/${id}`);
}

// Comments
export function getComments(postId) {
  return api.get(`/api/posts/${postId}/comments`);
}

export function createComment(data) {
  return api.post("/api/comments", data);
}

export function deleteComment(id) {
  return api.delete(`/api/comments/${id}`);
}

// Likes
export function toggleLike(postId) {
  return api.post("/api/likes", { post_id: postId });
}

// Follows
export function toggleFollow(followingId) {
  return api.post("/api/follows", { following_id: followingId });
}

export function getFollowers(userId) {
  return api.get(`/api/users/${userId}/followers`);
}

export function getFollowing(userId) {
  return api.get(`/api/users/${userId}/following`);
}

// Users
export function getUser(id) {
  return api.get(`/api/users/${id}`);
}

export default api;
