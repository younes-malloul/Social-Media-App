// Sidebar component: the left navigation column on desktop
// (hidden on mobile, where the bottom navigation is used instead).
// Home, Profile, Create, and the session area at the bottom: the
// logged-in user's chip and Logout, or Login and Register buttons.
import { store } from "../state.js";
import { el } from "../utils.js";
import { Avatar } from "./Avatar.js";

const ACTIVE = ["bg-indigo-600/40", "text-indigo-200", "font-semibold"];
const INACTIVE = ["text-slate-300", "hover:bg-slate-800"];

function navItem(label, onClick) {
  const button = el(
    "button",
    "w-full text-left px-3 py-2 rounded-xl text-sm transition-colors",
    label
  );
  button.addEventListener("click", onClick);
  return button;
}

export function Sidebar({ onHome, onProfile, onCreate, onLogin, onRegister, onLogout }) {
  const aside = el(
    "aside",
    "hidden lg:flex flex-col w-64 shrink-0 sticky top-0 h-screen p-4 border-r border-slate-800"
  );

  const logo = el("div", "flex flex-row items-center gap-2 px-2 py-3 mb-4");
  const logoMark = el(
    "span",
    "w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold",
    "S"
  );
  logo.appendChild(logoMark);
  logo.appendChild(el("span", "font-bold text-lg text-white", "Social App"));
  aside.appendChild(logo);

  const nav = el("nav", "flex flex-col gap-1");
  const homeBtn = navItem("Home", onHome);
  const profileBtn = navItem("Profile", onProfile);
  const createBtn = navItem("Create", onCreate);
  nav.appendChild(homeBtn);
  nav.appendChild(profileBtn);
  nav.appendChild(createBtn);
  aside.appendChild(nav);

  const session = el("div", "mt-auto pt-4 border-t border-slate-800");
  aside.appendChild(session);

  function renderSession() {
    session.replaceChildren();
    const currentUser = store.state.currentUser;
    if (currentUser) {
      const chip = el("button", "flex flex-row items-center gap-2 w-full px-2 py-2 rounded-xl hover:bg-slate-800 text-left");
      chip.appendChild(Avatar(currentUser.username, "sm"));
      chip.appendChild(el("span", "text-sm font-semibold text-white truncate", `@${currentUser.username}`));
      chip.addEventListener("click", () => onProfile());
      session.appendChild(chip);
      const logoutBtn = el(
        "button",
        "w-full mt-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-sm font-semibold",
        "Logout"
      );
      logoutBtn.addEventListener("click", onLogout);
      session.appendChild(logoutBtn);
    } else {
      const loginBtn = el(
        "button",
        "w-full bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-sm font-semibold",
        "Login"
      );
      loginBtn.addEventListener("click", onLogin);
      const registerBtn = el(
        "button",
        "w-full mt-2 border border-indigo-500 hover:bg-indigo-600/20 text-white px-4 py-2 rounded-xl text-sm font-semibold",
        "Register"
      );
      registerBtn.addEventListener("click", onRegister);
      session.appendChild(loginBtn);
      session.appendChild(registerBtn);
    }
  }

  function setActive(view) {
    const buttons = { home: homeBtn, profile: profileBtn };
    Object.entries(buttons).forEach(([key, button]) => {
      button.classList.remove(...ACTIVE, ...INACTIVE);
      button.classList.add(...(key === view ? ACTIVE : INACTIVE));
    });
  }

  renderSession();
  return { element: aside, update: renderSession, setActive };
}
