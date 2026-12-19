# Frontend

Pure JavaScript + Tailwind CSS frontend for Social-Media-App. It talks to the
PHP backend through Axios. No framework is used: the code is organised
React-style (a central store, components that return DOM elements, and pages),
but it is plain JavaScript — there is no React, Vue or any other framework
in `package.json`.

## Run it

```bash
cd Frontend
npm install
cp .env.example .env
npm run dev
```

The backend must be running separately. Serve `Backend/public` with PHP, for
example from the `Backend/public` directory:

```bash
php -S localhost:8000
```

Then set `VITE_API_URL` in `Frontend/.env` to the backend URL
(`http://localhost:8000` by default). If the variable is not set, the
frontend uses `http://localhost:8000`.

Note: the backend sends no CORS headers, so when the Vite dev server runs
on port 5173 and the backend on port 8000, the browser may block login and
feed requests. Apply the CORS fix for `Backend/public/index.php` first,
or serve the built frontend from the same origin as the backend.

## Build

```bash
npm run build
npm run preview
```

## Structure

```
Frontend/
  index.html            Minimal shell: only <div id="app">, the App mounts there.
  src/
    main.js             Entry point: mounts the App.
    app.js              App component: layout, navigation, auth, feed, profiles.
    state.js            Central store: state object, setState, subscribers.
    api.js              Axios layer: session, Bearer interceptor, 16 endpoints.
    utils.js            Helpers: element builder, relative time, initials.
    components/
      Avatar.js         Initials avatar (the backend has no profile pictures).
      Sidebar.js        Left navigation: Home, Profile, Create, session area.
      RightSidebar.js   Profile summary, suggested users, app info.
      PostComposer.js   X-style composer at the top of the feed.
      PostCard.js       Instagram-style post card with actions and comments.
      CommentList.js    Comments: load, render, add, delete own comment.
      FollowButton.js   Follow/unfollow toggle.
      AuthModal.js      Login/register dialog.
      ProfileCard.js    Profile header with counts and follow button.
      Toast.js          Toast messages.
    pages/
      HomePage.js       Centre feed: composer + post list + status line.
      ProfilePage.js    Profile view: header, follower lists, user posts.
```

## Layout

- Desktop: three columns — left sidebar navigation, centre feed, right
  sidebar with the profile summary and suggested users.
- Mobile: top bar and a fixed bottom navigation (Home, Create, Profile,
  Login/Logout).
- The dark slate/indigo theme from the previous frontend is kept.

## Features

- Register, login and logout. The token and the logged-in user are kept in
  `localStorage`.
- Home feed with real posts from `GET /api/posts`.
- Create, edit and delete your own posts.
- Comments: view, add and delete your own comments.
- Likes: toggle a like and see the updated total.
- Follows: follow and unfollow users from a post or a profile.
- Profile view: user details, follower and following lists, and that user's
  posts.
- Suggested users: only real authors from the loaded feed, with a working
  follow button.

## What is deliberately not included

The backend has no endpoints for stories, reels/video, direct messages,
notifications, search, profile editing, image upload (only an `image_url`
string) or pagination offset, so none of those are faked as working
features. There is no stories row, no notifications and no search results.

## Security notes

- All user-supplied content is rendered with `textContent`, never with
  `innerHTML`, so post text, comments and usernames cannot inject HTML.
- The auth token is sent as an `Authorization: Bearer` header. A `401`
  response clears the stored session.
