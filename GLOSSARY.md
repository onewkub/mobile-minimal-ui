# Mobile Minimal UI

A mobile-first MOBA-style HUD and window skin mod for Ragnarok Offline (`roBrowserLegacy`).

## Language

**Compact Chat Bar**:
The bottom-center HUD overlay (`#moba-bottom-chat`) showing a 3-line message preview and a single-line quick input for chat and server commands without obstructing gameplay.
_Avoid_: Mini chat, bottom chat, inline chat

**Expanded Chat Window**:
The full `#ChatBox` overlay opened from the **Compact Chat Bar** to browse scrollable history, switch **Chat Channels**, and send whispers.
_Avoid_: Full chat, ChatBox popup

**Chat Channel**:
The destination or filter tab for messages (`Public`, `Battle`, `Party`, `Guild`).
_Avoid_: Chat tab, chat mode

**Whisper Target**:
The character name entered in `#ChatBox`'s `.username` field when sending a private message instead of broadcasting to a **Chat Channel**.
_Avoid_: Recipient, PM name, username field
