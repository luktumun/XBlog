# XBlog API contract

Base URL: `http://localhost:5000/api`. Protected routes require `Authorization: Bearer <JWT>`. JSON errors use `{ "message": "..." }`. Request and response property names and response wrapping follow the assignment API documentation.

For the deployed app, configure `VITE_API_URL=https://xblog-om68.onrender.com/api` in the Vercel client project, and `CLIENT_URL=https://x-blog-six.vercel.app` plus a non-empty, randomly generated `JWT_SECRET` in the Render API service. `JWT_SECRET` must remain a deployment secret and must not be committed. Redeploy the client after changing `VITE_API_URL`; it is read at build time.

For Google redirect sign-in on Vercel, `client/vercel.json` proxies Firebase's `/__/auth/*` helper requests to the Firebase project, and the client uses `x-blog-six.vercel.app` as its Firebase `authDomain` on that host. In Google Cloud, add `https://x-blog-six.vercel.app/__/auth/handler` to the OAuth client's authorized redirect URIs, and keep `x-blog-six.vercel.app` in Firebase Authentication's authorized domains. If the deployed hostname changes, update `deployedAuthHost` in `client/src/pages/AuthPages.jsx`, the Vercel rewrite destination as needed, and the OAuth redirect URI.

## Authentication

| Method | Path | Auth | Request | Response |
|---|---|---|---|---|
| POST | `/auth/register` | No | `{ "name", "email", "password", "avatar" }` | `201 { "user": { "id", "name", "email", "avatar", "role" }, "token" }` |
| POST | `/auth/login` | No | `{ "email", "password" }` | `{ "user": { "id", "name", "email", "avatar", "role" }, "token" }` |
| POST | `/auth/google` | No | `{ "idToken" }` | `{ "user": { "id", "name", "email", "avatar", "role" }, "token" }` |
| GET | `/auth/me` | User | — | `{ "user": { "id", "name", "email", "avatar", "role" } }` |

Password accounts are hashed before storage. New password accounts receive the `user` role. Google sign-in exchanges the Firebase ID token with the server, which verifies the token and email before finding or creating an account. The legacy `/auth/google-login` path is retained as a secure alias and also requires `{ "idToken" }`; client-supplied profile fields and roles are never trusted. `ADMIN_EMAILS` can provision verified Google users as administrators.

For isolated automated tests only, set `NODE_ENV=test` and `GOOGLE_AUTH_TEST_MOCK=true` to allow profile-only requests to the Google auth routes. This creates a `user` identity from the submitted test profile and must never be enabled in a deployed environment; production requests continue to require a verified Firebase ID token.

## Posts

| Method | Path | Auth | Request | Response |
|---|---|---|---|---|
| POST | `/posts` | User | `{ "title", "content", "tags", "image" }` | `201` post document |
| GET | `/posts/:post_id` | Optional | — | post document with populated author, comments, `totalLikes`, and `likedByCurrentUser` |
| POST | `/posts/:post_id` | Owner or admin | any fields to update | updated post document |
| PUT | `/posts/:post_id` | Owner or admin | any fields to update | updated post document |
| GET | `/posts` | Optional | Optional `q`, `tag` query parameters | array of post documents |
| DELETE | `/posts/:post_id` | Owner or admin | — | `{ "message": "Post deleted successfully" }` |
| POST | `/posts/:post_id/like` | User | — | `{ "message": "Post liked" or "Post unliked", "totalLikes" }` |

The post owner and admin can update or delete posts. Search matches title/content; tag filtering matches an exact normalized tag. Posts include their comment list. `/posts/:post_id` and list entries include author `{ "_id", "name", "email" }`; likes are populated user IDs. Post creation/update returns a document with the author ID.

## Users

| Method | Path | Auth | Request | Response |
|---|---|---|---|---|
| GET | `/users/:user_id` | No | — | `{ "_id", "name", "email", "avatar", "postCount" }` |
| GET | `/users/me` | User | — | `{ "_id", "name", "email", "avatar", "postCount" }` |
| PUT | `/users/me` | User | Any of `{ "name", "avatar" }` | `{ "_id", "name", "email", "avatar" }` |
| GET | `/users/me/posts` | User | — | array of authored posts with `comments` and `commentCount` |

## Comments

| Method | Path | Auth | Request | Response |
|---|---|---|---|---|
| POST | `/posts/:post_id/comments` | User | `{ "text" }` | `201` comment document |
| GET | `/posts/:post_id/comments` | No | — | array of comments with populated author |
| DELETE | `/comments/:comment_id` | Author or admin | — | `{ "message": "Comment deleted successfully" }` |

## Uploads and administration

`POST /uploads` accepts an authenticated multipart image field named `image` (maximum 5 MB) and returns `{ "url" }`. Cloudinary credentials are configured with `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`. Set `FIREBASE_SERVICE_ACCOUNT` to compact service-account JSON or its file path for verified Google sign-in.

Admin-only routes are `GET /admin/dashboard` (`{ "users", "posts" }`) and `GET /admin/posts` (`{ "posts" }`). Administrators can use the documented post deletion route for any post. Admin role assignment is server-controlled; `ADMIN_EMAILS` can provision verified Google users.
