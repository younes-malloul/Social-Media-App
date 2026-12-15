# Frontend

Pure JavaScript + Tailwind CSS frontend for Social-Media-App. It talks to the
PHP backend through Axios. No framework is used.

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

## Build

```bash
npm run build
npm run preview
```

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

## Security notes

- All user-supplied content is rendered with `textContent`, never with
  `innerHTML`, so post text, comments and usernames cannot inject HTML.
- The auth token is sent as an `Authorization: Bearer` header. A `401`
  response clears the stored session.
