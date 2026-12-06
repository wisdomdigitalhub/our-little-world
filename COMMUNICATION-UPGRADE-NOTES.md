# Our Little World – Communication Upgrade

This update improves the existing communication system while retaining its Firestore collections and existing message fields.

## Chat improvements
- WhatsApp-inspired responsive conversation layout with improved message bubbles and date separators.
- Live partner online / offline / last-seen text in the chat header.
- Live typing indicator using the existing `couplePresence/{uid}` documents (`isTyping`, `typingTo`, `typingAt`).
- Message delivery receipts (`deliveredTo`) and read receipts (`readBy`) with single/double tick styling.
- Better scroll behaviour: new messages keep the view at the bottom only when the user is already near the latest messages.
- Emoji tray, quick voice/video call buttons, reply, reactions, pin/star, edit and delete remain available.
- Image and video sharing through the existing Cloudinary unsigned upload preset. Images are limited to 8 MB and videos to 25 MB.
- Existing voice-note recording and playback remains available.

## Voice and video calls
- Voice calls have a dedicated voice-call screen and a separate remote audio element.
- Video calls retain the full-screen main video and tappable floating picture-in-picture preview.
- Added front/rear camera switching on supported devices.
- Mute, camera toggle (video calls), visible End Call, call duration and connection status controls.
- Incoming-call prompt automatically opens the Calls section even if the user was elsewhere in the app.
- Recent call history and call-back controls.
- Unanswered outgoing calls are marked missed after 45 seconds.
- ICE restart attempts use increasing delays and are capped to avoid endless reconnect loops.
- Video sender bitrate adapts to measured network conditions; audio is kept separate from the video element for voice-call playback.

## Important service requirements

### TURN is still required for stronger real-world reliability
The application currently includes public STUN servers and accepts TURN servers through `window.OLW_TURN_SERVERS`. STUN alone cannot connect every mobile carrier or restrictive Wi-Fi network. For reliable fallback, configure a TURN provider and have a secure backend/Cloudflare Worker return short-lived credentials. Do not put permanent TURN secrets in this public GitHub Pages code.

The expected runtime value is an array of WebRTC ICE server objects, for example:

```js
window.OLW_TURN_SERVERS = [
  {
    urls: [
      "turn:YOUR-TURN-HOST:3478?transport=udp",
      "turn:YOUR-TURN-HOST:3478?transport=tcp",
      "turns:YOUR-TURN-HOST:5349?transport=tcp"
    ],
    username: "SHORT_LIVED_USERNAME",
    credential: "SHORT_LIVED_CREDENTIAL"
  }
];
```

This is a template only, not working credentials.

### Cloudinary
The existing unsigned upload preset must allow video uploads for chat video sharing. If the preset is configured for images only, image sharing and voice notes may continue working while video attachments fail until the preset is updated.

### Firestore rules
The project ZIP does not include Firestore security rules, so this update cannot verify the rules. Ensure the rules permit only the two approved users to read/write the existing chat, presence, and call documents, including the new presence and message receipt fields. Do not make these collections publicly readable or writable.

## Test checklist
1. Sign in on both approved accounts and verify online/offline/last-seen state.
2. Type from one account and verify the other sees the typing indicator.
3. Send text, image, video and voice note; verify delivery and seen ticks.
4. Scroll up through old messages while new messages arrive; verify the view does not jump unexpectedly.
5. Start and end voice calls from both directions.
6. Start video calls, switch the main/floating video, flip cameras and toggle mute/camera.
7. Verify incoming calls are visible even when the other person is on a different app section.
8. Test on Wi-Fi and mobile data, including switching networks during a call.
9. Configure TURN and repeat the network tests before describing calling as highly reliable.

No application can guarantee uninterrupted calls when either device loses usable internet connectivity.
