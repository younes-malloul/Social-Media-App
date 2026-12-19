// Central store, in the style of a React useState hook: one state
// object, a setState that merges a patch, and subscribers that run
// when the state changes. Components read the store and call
// setState; the App re-renders only the parts that depend on the
// changed state (navigation and sidebars), while the feed updates
// its own list in place so text being typed is never lost.
import { getStoredUser } from "./api.js";

export const store = {
  state: {
    currentUser: getStoredUser(),
    view: "home",
    profileUserId: null,
    posts: [],
    commentCounts: new Map(),
    likeTotals: new Map(),
  },
  listeners: new Set(),

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  },

  setState(patch) {
    Object.assign(this.state, patch);
    this.listeners.forEach((fn) => fn(this.state));
  },

  isLoggedIn() {
    return Boolean(this.state.currentUser);
  },
};
