# Our Little World — Updated deployment and notification setup

## What is in this package
- `index.html`: current app with the supplied public Firebase Web Push VAPID key and Cloudflare Worker URL.
- `manifest.webmanifest`: PWA install metadata and icons.
- `sw.js`: **one unified app-scope service worker** for PWA caching and Firebase background push notifications.
- `fcm/firebase-messaging-sw.js`: legacy placeholder; do not register it separately.
- `cloudflare-worker.js`: secure server-side sender for partner notifications.
- `icons/`: PWA icons.

App URL: `https://wisdomdigitalhub.github.io/our-little-world/`
Cloudflare Worker: `https://our-little-world-push.wisdomebubedaniel2009.workers.dev`
Firebase project: `our-little-world-231`

## 1. Upload to GitHub Pages
In the existing `wisdomdigitalhub/our-little-world` repository, replace the corresponding files at the repository root. Keep this exact structure:

```
index.html
manifest.webmanifest
sw.js
cloudflare-worker.js
PUSH-SETUP.md
icons/icon-192.png
icons/icon-512.png
icons/icon-maskable-512.png
fcm/firebase-messaging-sw.js
```

Commit to the branch configured for GitHub Pages and wait for deployment. Check these URLs in Chrome; each must load (not 404):
- `https://wisdomdigitalhub.github.io/our-little-world/`
- `https://wisdomdigitalhub.github.io/our-little-world/manifest.webmanifest`
- `https://wisdomdigitalhub.github.io/our-little-world/sw.js`
- `https://wisdomdigitalhub.github.io/our-little-world/icons/icon-192.png`

The `sw.js` URL should display JavaScript source. Do not put the app in a nested folder inside the repository; these files belong at the repository root.

## 2. Firebase Web Push
The supplied VAPID **public** key is already inserted in `index.html`. Verify in Firebase Console → project `our-little-world-231` → Project settings → Cloud Messaging → Web Push certificates that the public key matches. If it does not, replace the public key in `index.html` with the correct key for this project. Never publish a private VAPID key.

In Firebase Console → Messaging, make sure Firebase Cloud Messaging API is enabled for the project. Firebase Authentication and Cloud Firestore must also be enabled.

## 3. Cloudflare Worker variables and secrets
In Cloudflare → Workers & Pages → `our-little-world-push` → Settings → Variables and Secrets, configure:

| Name | Type | Value |
|---|---|---|
| `APP_ORIGIN` | Text | `https://wisdomdigitalhub.github.io` |
| `FIREBASE_PROJECT_ID` | Text | `our-little-world-231` |
| `FIREBASE_API_KEY` | Text | Firebase Web API key from the `firebaseConfig` object in `index.html` |
| `ALLOWED_UIDS` | Text | The two exact UIDs from `APPROVED_UIDS` in `index.html`, separated by a comma |
| `SERVICE_ACCOUNT_JSON` | Secret | Complete JSON key content from a service account in this same Firebase/Google Cloud project |

The service account needs permission to read Firestore documents (e.g. Cloud Datastore Viewer) and send FCM messages (Firebase Cloud Messaging API Admin). Enable Firebase Cloud Messaging API and Cloud Firestore API in Google Cloud if required. Never put the service-account JSON in GitHub or `index.html`.

After saving variables/secrets, deploy the Worker again. The Worker URL used by the website is already inserted in `index.html`.

## 4. Firestore rules
The signed-in two approved users must be allowed to write their own device token at:
`notificationTokens/{uid}/devices/{deviceId}`

For the existing two-member-only security model, a narrow rule for this collection can be added inside the existing `match /databases/{database}/documents` block:

```js
match /notificationTokens/{uid}/devices/{deviceId} {
  allow read, write: if request.auth != null
    && request.auth.uid == uid
    && request.auth.uid in [
      '4N1vE7pFwXN22DyEPGkMHLe558J3',
      'Bi6enkoSRDbuYFBp4dz5wZpydIN2'
    ];
}
```

Do not replace the rest of your existing Firestore rules with this snippet. It is only an additional match block; review for conflicting rules before changing production rules.

## 5. Enable notifications on each phone
1. Open the exact app URL directly in Google Chrome (not an in-app browser): `https://wisdomdigitalhub.github.io/our-little-world/`.
2. Sign in with that phone's approved account.
3. Tap **Enable notifications** and choose **Allow** in the browser prompt.
4. Wait for the app to say **Notifications enabled** and for the on-device test notification.
5. Repeat on the second phone with the other approved account.

If Chrome previously blocked permission: Chrome → site information / tune icon beside the address → Permissions → Notifications → Allow. Then reload the page and tap Enable notifications again. If using Android app info, also ensure Chrome notifications are allowed by Android.

## 6. Test in order
- First, tap Enable notifications on each phone. Both must show the local test notification.
- In Firestore, check `notificationTokens/{eachUid}/devices/{deviceId}` exists and contains a token.
- Put Phone B in the background and send a message from Phone A. Then reverse the test.
- Test voice notes, calls, letters, memories and game activity.
- Check Cloudflare Worker logs if partner alerts fail. The sender endpoint is `/notify`; its `/health` endpoint only confirms service/config presence, not successful delivery.

## 7. Installation
The manifest and root-scope service worker are configured for the `/our-little-world/` GitHub Pages path. Open the app in Chrome and allow it to finish loading online. The browser decides when it offers `beforeinstallprompt`; a website cannot force Chrome to show a native install dialog when Chrome's installability checks are not met. Confirm the manifest, icons and `sw.js` URLs above load successfully, then reload Chrome. If Chrome has already installed the app, launch it from the home screen.

## Troubleshooting notification status
- **Blocked in browser settings**: set this site's Notifications permission to Allow in Chrome settings; a website cannot override a browser denial.
- **Browser does not support web notifications**: use current Google Chrome on Android and open the URL directly.
- **Service worker not active / script 404**: verify the root `sw.js` URL loads and the file is at repository root; unregister stale workers only after confirming the new files are deployed, then reload.
- **Firebase Messaging not supported**: use Chrome in a secure context, not an embedded browser; check that the browser supports service workers, Push API and IndexedDB.
- **Firebase could not save token**: review Firestore rules for the token path above and check Firebase Console errors.
- **Firebase did not issue a push token**: verify the VAPID public key belongs to `our-little-world-231` and FCM API is enabled.
- **Partner notification not delivered**: verify recipient has enabled notifications and a token document exists; check Cloudflare logs, exact `APP_ORIGIN`, both exact UIDs, service account JSON secret and Google API permissions.

No live delivery is claimed until both phones receive the test push while the receiving app is in the background.
