# Simple Firebase To-Do List

A small to-do list website made with HTML, CSS, and JavaScript. It uses Firebase Authentication for email/password accounts and Cloud Firestore to save each user's tasks. It is designed to be hosted as a static site on GitHub Pages.

## Project files

- `index.html` — page structure and sign-in/task forms.
- `styles.css` — basic styling.
- `app.js` — Firebase setup, account actions, and task operations.
- `firestore.rules` — server-side rules that keep each user's tasks private.

## 1. Create and configure a Firebase project

1. Open the [Firebase Console](https://console.firebase.google.com/) and create a project.
2. In the project overview, add a **Web app**.
3. Firebase will show a configuration object. Copy its values into the `firebaseConfig` object near the top of `app.js`, replacing `YOUR_API_KEY`, `YOUR_PROJECT_ID`, and `YOUR_APP_ID`.
   - The Firebase web config is intended to be included in client-side website code. Do not put a service account key or other private server credentials in this project.
4. In **Build → Authentication → Sign-in method**, enable **Email/Password**.
5. In **Build → Firestore Database**, create a database.
6. Open the Firestore **Rules** tab, replace the rules with the contents of `firestore.rules`, and click **Publish**. Do not leave the database using unrestricted test rules.

## 2. Host the website on GitHub Pages

1. Create a GitHub repository for the project.
2. Upload `index.html`, `styles.css`, and `app.js` to the repository's root folder. Keep `firestore.rules` and this README there too for reference.
3. In the repository, open **Settings → Pages**.
4. Under the build/deployment source, choose **Deploy from a branch**, select your main branch, and choose the `/ (root)` folder. Save.
5. Wait for GitHub Pages to publish the site, then open the URL it provides.
6. In Firebase Console, open **Authentication → Settings → Authorized domains** and add your GitHub Pages hostname (for example, `your-username.github.io`). If you use a custom domain, add that hostname too. You do not need to include the repository name or a page path.

## 3. Test it

1. Open the published website.
2. Create an account with an email address and a password of at least 6 characters.
3. Add a few tasks, edit one, mark one complete, and remove one.
4. Sign out, then create or sign in with a different account. That account should see its own empty list, not the first user's tasks.
5. Sign back in to the first account. Its tasks should still be there.

## Preview on your computer

Because this project uses JavaScript modules, open it through a local web server rather than double-clicking `index.html`.

From the project folder, run:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000` in your browser. Firebase normally includes `localhost` as an authorized Authentication domain for development; add it in Firebase Authentication settings if your project requires it.

## How the data is organized

Each task is stored at:

```text
users/{userId}/tasks/{taskId}
```

The `userId` is the Firebase Authentication UID of the signed-in user. The Firestore rules check that UID on every read and write, so the browser interface is not the only thing preventing access to another user's tasks.

The website listens for Firestore changes in real time, so updates appear automatically when the list changes.

## Notes

- This is a small starter project, not a complete production account system. Consider adding email verification, password reset, and Firebase App Check before making a larger public service.
- Firebase web configuration values are public client-side identifiers. The important protection for the task data is the published Firestore Security Rules.
- Firestore usage may incur charges depending on usage and the current Firebase plan. Review the usage and billing information in your Firebase project.
