# OUR LITTLE WORLD — FULL DEPLOYMENT GUIDE

This package contains the PWA installation files, the Firebase Cloud Messaging (FCM) browser worker, and a Cloudflare Worker that securely sends partner notifications. Follow the sections in order. Do not publish a Firebase service-account JSON key in the GitHub repository.

## What is included

- `index.html` — the complete app with the Install App and Enable notifications actions.
- `manifest.webmanifest` — PWA identity, display mode, and icons.
- `sw.js` — app-shell/offline service worker.
- `fcm/firebase-messaging-sw.js` — background push notification service worker.
- `icons/` — the required PWA icons.
- `cloudflare-worker.js` — server-side FCM sender; this file is deployed to Cloudflare, not copied into the website.
- `PUSH-SETUP.md` — this guide.

## Before you begin

You need access to:

1. The GitHub repository that hosts Our Little World.
2. Firebase project `our-little-world-231`.
3. Google Cloud Console for the same Firebase project.
4. A Cloudflare account.
5. Both approved Our Little World sign-in accounts and both phones.

The website must be served over HTTPS. GitHub Pages supplies HTTPS. Do not test by opening `index.html` as a local file.

---

## PART A — Deploy the website to GitHub Pages

### A1. Download and extract this package

1. Download `Our_Little_World_App_Upgrade.zip`.
2. Extract it on your computer.
3. Open the extracted folder. You should see `index.html`, `manifest.webmanifest`, `sw.js`, `fcm`, and `icons`.

### A2. Upload the files without changing the folder structure

In your GitHub repository, upload/replace these paths at the same level as the existing `index.html`:

```text
index.html
manifest.webmanifest
sw.js
fcm/
  firebase-messaging-sw.js
icons/
  icon-192.png
  icon-512.png
  icon-maskable-512.png
```

Also keep `PUSH-SETUP.md` in the repository if you want the guide available there. Do not upload `cloudflare-worker.js` as a website page; it is deployed separately in Part C.

If your existing app is hosted from a repository subfolder, keep all the files together in that same app folder. Do not put `fcm` or `icons` in a different folder.

### A3. Commit the changes and wait for GitHub Pages

1. Commit the uploaded files to the branch/folder configured for GitHub Pages.
2. Open the repository's **Settings → Pages** and confirm Pages is enabled for the correct branch and folder.
3. Wait for the deployment to finish.
4. Open your actual app URL, not the GitHub repository source page.

For a project site, the URL usually looks like `https://YOUR-USERNAME.github.io/REPOSITORY/`. For a user site, it usually looks like `https://YOUR-USERNAME.github.io/`.

### A4. Check the public files

Open each of these in the browser, adding your real app base path:

- `.../manifest.webmanifest` — should display JSON, not a 404.
- `.../sw.js` — should display JavaScript, not a 404.
- `.../fcm/firebase-messaging-sw.js` — should display JavaScript, not a 404.
- `.../icons/icon-192.png` — should display the app icon.

If any is a 404, correct the folder placement before continuing.

---

## PART B — Configure Firebase Web Push (VAPID)

### B1. Generate the public VAPID key

1. Open Firebase Console and select `our-little-world-231`.
2. Open **Project settings → Cloud Messaging**.
3. Find **Web configuration → Web Push certificates**.
4. Generate a key pair if one does not already exist.
5. Copy the **public key**.

Only the public VAPID key goes in `index.html`. Never put the VAPID private key in the website.

### B2. Add the public key to the app

1. Open the deployed `index.html` in your GitHub repository editor.
2. Find `FCM_VAPID_PUBLIC_KEY`.
3. Replace `[VAPID public key already inserted into index.html]` with the public key you copied. Keep the quotation marks.
4. Save/commit the change.

### B3. Enable the required Google APIs

In Google Cloud Console, select the same project and confirm these APIs are enabled:

- Firebase Cloud Messaging API
- Identity Toolkit API (Firebase Authentication token verification)
- Cloud Firestore API

Firebase may enable some automatically. If an API is disabled, enable it and wait a few minutes.

---

## PART C — Deploy the secure Cloudflare push sender

### C1. Create the Worker

1. Open Cloudflare Dashboard.
2. Go to **Workers & Pages → Create → Worker**.
3. Name it `our-little-world-push`.
4. Deploy the starter Worker once.
5. Open **Edit code**.
6. Replace the starter code with the complete contents of this package's `cloudflare-worker.js`.
7. Save and deploy.
8. Copy the Worker URL. It normally ends in `.workers.dev`.

### C2. Add the Worker variables

Open the Worker **Settings → Variables and Secrets**. Add these variables exactly:

| Variable | Type | Value |
|---|---|---|
| `APP_ORIGIN` | Text | `https://wisdomdigitalhub.github.io` — exact origin, no trailing slash |
| `FIREBASE_PROJECT_ID` | Text | `our-little-world-231` |
| `FIREBASE_API_KEY` | Text | The Firebase web API key from the `firebaseConfig` object in `index.html` |
| `ALLOWED_UIDS` | Text | The two exact UID values in the `APPROVED_UIDS` array in `index.html`, separated by one comma |
| `SERVICE_ACCOUNT_JSON` | **Secret** | The full JSON key content created in C3 below |

Important for `APP_ORIGIN`: your supplied website origin is `https://wisdomdigitalhub.github.io`. Use that exact value for `APP_ORIGIN`. The repository path is not part of the origin.

### C3. Create a dedicated Google service account key

This is required because the Cloudflare Worker must read the partner's registered FCM device tokens from Firestore and send FCM HTTP v1 messages.

1. Open Google Cloud Console for `our-little-world-231`.
2. Go to **IAM & Admin → Service Accounts**.
3. Create a dedicated service account, for example `our-little-world-push`.
4. Grant it the minimum required permissions:
   - Firestore/Datastore read access for the token documents (a suitable predefined role is **Cloud Datastore Viewer** / `roles/datastore.viewer`).
   - Firebase Cloud Messaging send permission (for example **Firebase Cloud Messaging API Admin** / `roles/firebasecloudmessaging.admin`, if available in the project).
5. Open the service account → **Keys → Add key → Create new key → JSON**.
6. Download the JSON key.
7. In Cloudflare Worker settings, add `SERVICE_ACCOUNT_JSON` as a **Secret** and paste the entire JSON file contents into the secret value.
8. Save the secret and redeploy the Worker if Cloudflare requests it.

Keep the downloaded JSON key private. Do not upload it to GitHub, send it in chat, or paste it into `index.html`. If it is ever exposed, delete/revoke that key in Google Cloud and create a new one.

### C4. Check the Worker

Open this address in a browser, replacing the hostname with your real Worker URL:

`https://YOUR-WORKER.workers.dev/health`

When opened from your deployed app origin, it should return JSON with `"ok":true`. It also reports whether the project and secret are configured. The health check does not prove that FCM can deliver yet; the device test in Part E does that.

If you get `Origin not allowed`, check `APP_ORIGIN` and make sure it is the website origin only. If you open the health URL directly in a new tab, the browser may omit the app's Origin header and the Worker may reject it; test the health URL from the deployed app's browser console or use the browser's developer tools while on the app page.

### C5. Connect the Worker to the website

1. Your supplied Worker URL is `https://our-little-world-push.wisdomebubedaniel2009.workers.dev`.
2. In GitHub, edit `index.html`.
3. Find `PUSH_WORKER_URL`.
4. The Worker URL is already inserted in this package as `https://our-little-world-push.wisdomebubedaniel2009.workers.dev` (without `/notify`).
5. Commit the change and wait for GitHub Pages to redeploy.

---

## PART D — Confirm Firestore token writes are permitted

When each person enables notifications, the app saves that device's FCM token at:

`notificationTokens/{their-auth-uid}/devices/{device-id}`

Your current Our Little World rules allow the two approved accounts to read/write app documents. If you later tighten your Firestore rules, make sure each signed-in approved user can write their own token documents. Do not replace all existing rules with a sample snippet without reviewing the rest of the app's collections.

The token documents should contain fields such as `token`, `uid`, `platform`, and `updatedAt`.

---

## PART E — Enable notifications on both phones

Do this separately on each phone. Notification permission is per browser/device; enabling it on one phone does not enable it on the other.

1. On Phone A, open the deployed HTTPS app in a supported browser.
2. Sign in with the first approved Our Little World account.
3. Tap **Enable notifications** inside the app.
4. When the browser asks, choose **Allow**.
5. Wait for the test notification: “This device is ready to receive your partner's alerts.”
6. Repeat on Phone B using the second approved account.
7. Keep Phone B's browser/app in the background and send a chat message from Phone A.
8. Confirm Phone B receives a notification. Then test in the opposite direction.
9. Also test a voice note, love letter, memory, shared feature, and outgoing call alert.

The receiving person must have enabled notifications on the receiving device first. The sender does not need to enable notifications to send an alert.

---

## PART F — Install Our Little World

### Android Chrome

1. Open the deployed HTTPS app in Chrome.
2. Wait for the app page to finish loading.
3. Tap **Install app** in Our Little World.
4. Chrome should show its native install confirmation when it has made the app installable.
5. Confirm installation. The app should then open from the home screen/app launcher.

The button uses the browser's native `beforeinstallprompt` event. A website cannot force Chrome to offer that event. If the event is unavailable, the button displays a short availability message instead of pretending installation succeeded. Check HTTPS, the manifest/icon URLs, service-worker registration, and whether the app is already installed.

### iPhone/iPad

Safari on iOS does not provide websites with a programmatic native Add to Home Screen prompt. Therefore no website button can force that system sheet. Open the site in Safari, use **Share → Add to Home Screen**, and launch the installed web app from its Home Screen icon. Web push on iPhone/iPad also requires the web app to be added to the Home Screen and a supported iOS/iPadOS version.

### Desktop

Use a supported Chromium browser such as Chrome or Edge. If the browser marks the PWA installable, the **Install app** button opens its native install prompt.

---

## PART G — What sends notifications

The app currently requests partner alerts after these saved actions:

- Text/photo chat messages
- Voice notes
- Outgoing voice/video calls
- Love letters
- Memories
- Shared feature records (the shared life features that save through the app's shared-feature handler)

The push alert tells the recipient to open Our Little World. It does not guarantee that a call can be answered from the lock screen. The app's calling screen still needs to open for the recipient to answer.

---

## PART H — Troubleshooting checklist

### Install button says the install option is unavailable

- Confirm you opened the HTTPS GitHub Pages site, not a local file or repository preview.
- Confirm `manifest.webmanifest`, `sw.js`, and all three icon URLs load successfully.
- Confirm the app is not already installed.
- On Android, use an up-to-date Chrome browser. Some browsers do not expose the programmatic install prompt.
- On iPhone/iPad, use Safari's Share → Add to Home Screen; the website cannot open that native sheet itself.

### Enable notifications reports that the VAPID key is missing

- Confirm you replaced the VAPID placeholder in the deployed `index.html` with the Firebase **public** Web Push key.
- Confirm the updated GitHub Pages deployment has finished; refresh the app.

### Notification permission is denied

- Change notification permission in the browser/site settings and in the phone's system notification settings. The app cannot override a denial.

### Worker returns 403

- `APP_ORIGIN` must match the browser's `location.origin` exactly.
- `ALLOWED_UIDS` must contain the two exact approved UIDs from `APPROVED_UIDS`.
- Sign in with one of the two approved accounts.

### Worker returns 500 or Google authorization fails

- Confirm `SERVICE_ACCOUNT_JSON` is a Cloudflare **Secret** containing the complete valid JSON key.
- Confirm the service account has Firestore/Datastore read permission and FCM send permission.
- Confirm Firebase Cloud Messaging API and Cloud Firestore API are enabled.

### Worker says the recipient has not enabled notifications

- Sign in on the recipient's phone and tap **Enable notifications** there.
- Check that permission is Granted and that the test notification appears.
- Check Firestore for `notificationTokens/{recipientUid}/devices/{deviceId}`.

### The token exists but push still fails

- Check Cloudflare Worker logs for the FCM error.
- Check that the service account belongs to the same Google Cloud project as `our-little-world-231`.
- Check that the FCM registration token has not been revoked; sign out/in or re-enable notifications to refresh it.
- Check Android/browser notification settings, battery restrictions, Focus/Do Not Disturb, and network access.

---

## Important limitations and safety notes

- A successful code upload is not the same as a successful live push test. Real delivery must be tested on both devices.
- Push notifications are best-effort and depend on browser, OS, network, and push-service availability. They are not guaranteed to ring like native phone calls.
- Background push can alert the recipient and open the app. It cannot force an OS-level incoming-call overlay or bypass device security settings.
- Do not publish service-account keys or private VAPID keys.
- The Firebase web API key and VAPID public key are designed to be used by the client; secure them with appropriate Firebase/API restrictions and Firestore rules, not by treating them as private keys.


## Values already connected in this supplied package

The supplied Firebase Web Push public VAPID key and Cloudflare Worker URL have already been inserted into `index.html`. You do not need to edit those two constants again. The Cloudflare Worker still needs its server-side variables/secrets configured and its live delivery tested.
