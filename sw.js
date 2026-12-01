/* Our Little World unified PWA + Firebase Cloud Messaging service worker.
 * This worker must remain at /our-little-world/sw.js and controls the app scope.
 */
importScripts("https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js");

const CACHE_NAME = "our-little-world-shell-v7";
const APP_SHELL = ["./", "./index.html", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-maskable-512.png"];

try {
  firebase.initializeApp({
    apiKey: "AIzaSyB4rye8euXbc8saIVuMhvJX0ILe1Ibsua",
    authDomain: "our-little-world-231.firebaseapp.com",
    projectId: "our-little-world-231",
    storageBucket: "our-little-world-231.firebasestorage.app",
    messagingSenderId: "519983111157",
    appId: "1:519983111157:web:5092cadc0de07928749ebc"
  });
  const messaging = firebase.messaging();
  messaging.onBackgroundMessage(payload => {
    const title = payload.data?.title || payload.notification?.title || "Our Little World 💗";
    const options = {
      body: payload.data?.body || payload.notification?.body || "Your person shared something with you.",
      icon: "./icons/icon-192.png",
      badge: "./icons/icon-192.png",
      tag: payload.data?.eventId || "olw-background-notification",
      renotify: true,
      data: { url: payload.data?.url || "/our-little-world/" }
    };
    return self.registration.showNotification(title, options);
  });
} catch (error) {
  console.error("Our Little World Firebase background messaging failed to initialize:", error);
}

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith("our-little-world-shell-") && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.includes("firebase") || url.pathname.includes("firestore") || url.pathname.includes("auth")) return;
  if (request.mode === "navigate") {
    event.respondWith(fetch(request).then(response => {
      if (response && response.ok) { const copy = response.clone(); caches.open(CACHE_NAME).then(cache => cache.put("./index.html", copy)); }
      return response;
    }).catch(async () => (await caches.match("./index.html")) || (await caches.match("./"))));
    return;
  }
  event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => {
    if (response && response.ok) { const copy = response.clone(); caches.open(CACHE_NAME).then(cache => cache.put(request, copy)); }
    return response;
  })));
});
self.addEventListener("notificationclick", event => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || "/our-little-world/", self.location.origin).href;
  event.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
    for (const client of list) {
      if (client.url.startsWith(self.location.origin) && "focus" in client) {
        client.navigate(target); return client.focus();
      }
    }
    return self.clients.openWindow(target);
  }));
});
