// AuthModal component: the login/register dialog. Registering
// creates the account through POST /api/register and then asks the
// user to log in; logging in uses POST /api/login and returns the
// token and the user, which the App stores in the session.
import { apiErrorMessage, login, register } from "../api.js";
import { el } from "../utils.js";
import { toast } from "./Toast.js";

export function AuthModal({ onLoggedIn }) {
  let mode = "login";

  const overlay = el(
    "div",
    "hidden fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
  );
  const panel = el("div", "bg-slate-800 border border-indigo-500 rounded-2xl text-white p-6 w-full max-w-md");
  const head = el("div", "flex flex-row justify-between items-center mb-4");
  const title = el("h2", "font-semibold text-lg", "Login");
  const closeBtn = el("button", "text-indigo-300 hover:text-white text-xl leading-none", "×");
  closeBtn.addEventListener("click", close);
  head.appendChild(title);
  head.appendChild(closeBtn);
  panel.appendChild(head);

  const form = el("form", "");
  const usernameWrap = el("div", "hidden mb-3");
  usernameWrap.appendChild(el("label", "block text-xs text-indigo-300 mb-1", "Username"));
  const usernameInput = el(
    "input",
    "w-full rounded-md bg-slate-900 border border-slate-700 text-white text-sm p-2"
  );
  usernameInput.type = "text";
  usernameInput.maxLength = 50;
  usernameWrap.appendChild(usernameInput);
  form.appendChild(usernameWrap);

  const emailWrap = el("div", "mb-3");
  emailWrap.appendChild(el("label", "block text-xs text-indigo-300 mb-1", "Email"));
  const emailInput = el(
    "input",
    "w-full rounded-md bg-slate-900 border border-slate-700 text-white text-sm p-2"
  );
  emailInput.type = "email";
  emailInput.maxLength = 100;
  emailInput.required = true;
  emailWrap.appendChild(emailInput);
  form.appendChild(emailWrap);

  const passwordWrap = el("div", "mb-3");
  passwordWrap.appendChild(el("label", "block text-xs text-indigo-300 mb-1", "Password"));
  const passwordInput = el(
    "input",
    "w-full rounded-md bg-slate-900 border border-slate-700 text-white text-sm p-2"
  );
  passwordInput.type = "password";
  passwordInput.minLength = 8;
  passwordInput.required = true;
  passwordWrap.appendChild(passwordInput);
  form.appendChild(passwordWrap);

  const errorEl = el("p", "hidden text-xs text-red-400 mb-3", "");
  form.appendChild(errorEl);

  const submitBtn = el(
    "button",
    "w-full bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-sm font-semibold",
    "Continue"
  );
  submitBtn.type = "submit";
  form.appendChild(submitBtn);

  const switchBtn = el(
    "button",
    "underline hover:text-indigo-200 text-xs text-indigo-300 mt-3 w-full text-center",
    "Create an account instead"
  );
  switchBtn.type = "button";
  switchBtn.addEventListener("click", () => open(mode === "register" ? "login" : "register"));

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    try {
      if (mode === "register") {
        const username = usernameInput.value.trim();
        if (!username) throw new Error("Username is required.");
        if (password.length < 8) throw new Error("Password must be at least 8 characters.");
        await register({ username, email, password });
        toast("Account created. Please log in.");
        open("login");
        return;
      }
      const response = await login({ email, password });
      const data = response.data.data;
      close();
      toast(`Welcome back, ${data.user.username}.`);
      if (onLoggedIn) onLoggedIn(data.token, data.user);
    } catch (error) {
      errorEl.textContent = error.message || apiErrorMessage(error, "Login failed.");
      errorEl.classList.remove("hidden");
    }
  });

  panel.appendChild(form);
  panel.appendChild(switchBtn);
  overlay.appendChild(panel);
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) close();
  });

  function open(nextMode) {
    mode = nextMode;
    title.textContent = mode === "register" ? "Register" : "Login";
    usernameWrap.classList.toggle("hidden", mode !== "register");
    switchBtn.textContent = mode === "register" ? "Log in instead" : "Create an account instead";
    errorEl.classList.add("hidden");
    overlay.classList.remove("hidden");
  }

  function close() {
    overlay.classList.add("hidden");
    form.reset();
  }

  return { element: overlay, open, close };
}
