# Our Little World – Video Call Upgrade

## Included in this update
- The hang-up control is placed first in the call controls and remains visible while the call screen is open.
- Ending a call immediately closes local camera/microphone tracks and the WebRTC peer connection, then signals the other device to end.
- Partner presence is displayed on the Calls page and in the active call; the status distinguishes online, offline and in-call.
- Camera capture starts at a mobile-friendly 640x480 / 24 fps target and enables browser echo cancellation, noise suppression and automatic gain control.
- Expensive canvas-based video effects no longer run automatically. They start only when a user changes a video effect.
- WebRTC ICE restart recovery and basic sender bitrate adaptation are enabled.

## Important network requirement
The current app has public STUN servers. STUN alone cannot establish calls through every carrier-grade NAT, restrictive Wi-Fi or firewall. For stronger real-world reliability, configure a TURN relay service with short-lived credentials. Never put a permanent TURN API secret in `index.html` or public GitHub files.

The app accepts an array of TURN server objects through `window.OLW_TURN_SERVERS`, for example the shape below (use real short-lived credentials returned by your secure backend):

```js
window.OLW_TURN_SERVERS = [
  {
    urls: ["turn:YOUR-TURN-HOST:3478?transport=udp", "turn:YOUR-TURN-HOST:3478?transport=tcp", "turns:YOUR-TURN-HOST:5349?transport=tcp"],
    username: "SHORT_LIVED_USERNAME",
    credential: "SHORT_LIVED_CREDENTIAL"
  }
];
```

This is a configuration template, not working credentials. A secure endpoint/worker must issue temporary TURN credentials and set this variable before the app creates its peer connection. Without TURN credentials configured, the improvements help but cannot guarantee calls on every mobile network.

## Test checklist
1. Sign in on two different devices and confirm each sees the other's Online now status.
2. Start a video call and confirm the red End call button remains visible on both portrait and landscape screens.
3. End the call from either device and confirm both cameras/microphones stop.
4. Test on mobile data and Wi-Fi, then switch one device between networks during a call.
5. For a proper restrictive-network test, configure TURN first and repeat the test.

No client-side change can guarantee uninterrupted video when either device has no usable internet connection.
