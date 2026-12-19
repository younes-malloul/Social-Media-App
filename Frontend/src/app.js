// App: the entry component. It builds the three-column layout
// (sidebar, centre feed, right sidebar), mounts the Home and
// Profile pages, and owns the shared behaviour: navigation, auth,
// loading the feed and opening profiles. The pages and components
// only render; they never talk to the router or to each other.
import {
  apiErrorMessage,
  clearSession,
  getFollowers,
  getFollowing,
  getPosts,
  getUser,
  getToken,
  logout,
  saveSession,
} from "./api.js";
import { store } from "./state.js";
import { el } from "./utils.js";
import { AuthModal } from "./components/AuthModal.js";
import { RightSidebar } from "./components/RightSidebar.js";
import { Sidebar } from "./components/Sidebar.js";
import { toast } from "./components/Toast.js";
import { HomePage } from "./pages/HomePage.js";
import { ProfilePage } from "./pages/ProfilePage.js";

export class App {
  constructor(root) {
    this.root = root;
    this.authModal = AuthModal({ onLoggedIn: (token, user) => this.handleLoggedIn(token, user) });

    this.homePage = HomePage({
      requireAuth: () => this.requireAuth(),
      openProfile: (userId) => this.openProfile(userId),
      onPostCreated: (post) => this.handlePostCreated(post),
      onPostDeleted: () => this.rightSidebar.update(),
    });
    this.profilePage = ProfilePage({
      openProfile: (userId) => this.openProfile(userId),
      requireAuth: () => this.requireAuth(),
    });

    this.sidebar = Sidebar({
      onHome: () => this.showHome(),
      onProfile: () => this.openOwnProfile(),
      onCreate: () => this.focusComposer(),
      onLogin: () => this.authModal.open("login"),
      onRegister: () => this.authModal.open("register"),
      onLogout: () => this.handleLogout(),
    });
    this.rightSidebar = RightSidebar({
      openProfile: (userId) => this.openProfile(userId),
      requireAuth: () => this.requireAuth(),
      onLogin: () => this.authModal.open("login"),
    });

    window.addEventListener("auth:expired", () => {
      store.setState({ currentUser: null });
      this.updateAuth();
      toast("Your session expired. Please log in again.");
    });
  }

  mount() {
    const shell = el("div", "min-h-screen bg-slate-900 text-white");

    // Top bar, mobile only.
    const topBar = el(
      "div",
      "lg:hidden sticky top-0 z-40 flex flex-row items-center justify-between px-4 py-3 bg-slate-900 border-b border-slate-800"
    );
    topBar.appendChild(el("span", "font-bold text-lg", "Social App"));
    this.topBarUser = el("button", "text-sm font-semibold text-indigo-200", "");
    this.topBarUser.addEventListener("click", () => {
      if (store.state.currentUser) this.openOwnProfile();
      else this.authModal.open("login");
    });
    topBar.appendChild(this.topBarUser);
    shell.appendChild(topBar);

    const layout = el("div", "flex flex-row justify-center max-w-7xl mx-auto");
    layout.appendChild(this.sidebar.element);

    this.main = el("main", "flex-1 min-w-0");
    this.main.appendChild(this.homePage.element);
    layout.appendChild(this.main);

    layout.appendChild(this.rightSidebar.element);
    shell.appendChild(layout);

    // Bottom navigation, mobile only.
    this.bottomNav = el(
      "nav",
      "lg:hidden fixed bottom-0 left-0 right-0 z-40 flex flex-row justify-around bg-slate-900 border-t border-slate-800 py-2"
    );
    const homeNavBtn = el("button", "text-sm font-semibold text-indigo-200 px-3 py-1", "Home");
    homeNavBtn.addEventListener("click", () => this.showHome());
    const createNavBtn = el("button", "text-sm font-semibold text-indigo-200 px-3 py-1", "Create");
    createNavBtn.addEventListener("click", () => this.focusComposer());
    const profileNavBtn = el("button", "text-sm font-semibold text-indigo-200 px-3 py-1", "Profile");
    profileNavBtn.addEventListener("click", () => this.openOwnProfile());
    this.authNavBtn = el("button", "text-sm font-semibold text-indigo-200 px-3 py-1", "Login");
    this.authNavBtn.addEventListener("click", () => {
      if (store.state.currentUser) this.handleLogout();
      else this.authModal.open("login");
    });
    this.bottomNav.appendChild(homeNavBtn);
    this.bottomNav.appendChild(createNavBtn);
    this.bottomNav.appendChild(profileNavBtn);
    this.bottomNav.appendChild(this.authNavBtn);
    shell.appendChild(this.bottomNav);

    this.root.appendChild(shell);
    document.body.appendChild(this.authModal.element);
    this.updateAuth();
    this.showHome();
    this.loadFeed();
  }

  updateAuth() {
    this.sidebar.update();
    this.rightSidebar.update();
    this.homePage.updateAuth();
    const currentUser = store.state.currentUser;
    this.topBarUser.textContent = currentUser ? `@${currentUser.username}` : "Login";
    this.authNavBtn.textContent = currentUser ? "Logout" : "Login";
  }

  requireAuth() {
    if (getToken() && store.state.currentUser) return true;
    toast("Please log in first.");
    this.authModal.open("login");
    return false;
  }

  showHome() {
    store.setState({ view: "home", profileUserId: null });
    this.main.replaceChildren(this.homePage.element);
    this.sidebar.setActive("home");
    window.scrollTo(0, 0);
  }

  focusComposer() {
    if (!this.requireAuth()) return;
    this.showHome();
    const textarea = this.homePage.element.querySelector("textarea");
    if (textarea) textarea.focus();
    window.scrollTo(0, 0);
  }

  openOwnProfile() {
    if (!this.requireAuth()) return;
    this.openProfile(store.state.currentUser.id);
  }

  async openProfile(userId) {
    store.setState({ view: "profile", profileUserId: userId });
    this.main.replaceChildren(this.profilePage.element);
    this.sidebar.setActive("profile");
    window.scrollTo(0, 0);
    this.profilePage.setStatus("Loading profile...");
    try {
      const [userRes, followersRes, followingRes] = await Promise.all([
        getUser(userId),
        getFollowers(userId),
        getFollowing(userId),
      ]);
      if (store.state.posts.length === 0) await this.loadFeed();
      const userPosts = store.state.posts.filter((p) => p.user_id === userId);
      this.profilePage.render({
        user: userRes.data.data,
        followers: followersRes.data.data || [],
        following: followingRes.data.data || [],
        posts: userPosts,
        currentUser: store.state.currentUser,
      });
    } catch (error) {
      this.profilePage.setStatus(apiErrorMessage(error, "Could not load profile."));
    }
  }

  async loadFeed() {
    this.homePage.setStatus("Loading posts...");
    try {
      const response = await getPosts();
      const posts = response.data.data || [];
      store.setState({ posts });
      this.homePage.renderPosts(posts);
      this.rightSidebar.update();
      return posts;
    } catch (error) {
      this.homePage.setStatus(apiErrorMessage(error, "Could not load posts."));
      return [];
    }
  }

  handlePostCreated(post) {
    store.setState({ posts: [post, ...store.state.posts] });
    this.homePage.prependPost(post);
    this.rightSidebar.update();
  }

  handleLoggedIn(token, user) {
    saveSession(token, user);
    store.setState({ currentUser: user });
    this.updateAuth();
    this.loadFeed();
  }

  async handleLogout() {
    try {
      await logout();
    } catch {
      // The token may already be expired; clear the local session anyway.
    }
    clearSession();
    store.setState({ currentUser: null });
    this.updateAuth();
    toast("Logged out.");
    this.loadFeed();
  }
}
