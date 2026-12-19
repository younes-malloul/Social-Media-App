// Avatar component: a coloured circle with the user's initials.
// The backend has no profile pictures, so initials are used instead
// of a photo for every user.
import { el, initials } from "../utils.js";

const SIZES = {
  sm: "w-6 h-6 text-xs",
  md: "w-10 h-10 text-sm",
  lg: "w-16 h-16 text-xl",
};

export function Avatar(username, size = "md") {
  return el(
    "div",
    `${SIZES[size] || SIZES.md} rounded-full bg-indigo-600 text-white flex items-center justify-center font-semibold shrink-0`,
    initials(username)
  );
}
