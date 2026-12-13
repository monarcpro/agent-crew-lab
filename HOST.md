# Hosting the room

For the person running the workshop, or anyone who wants to try step 4 alone. The room is a small guest list on one
laptop: everyone who shares an agent signs in to it, and every crew reads it to find guests.

## Open the room

In the lab folder (after `npm install`), pick a room word and start the room:

```bash
A2A_TOKEN=pick-a-word npm run room
```

On Windows (PowerShell): `$env:A2A_TOKEN="pick-a-word"; npm run room`

You can also put `A2A_TOKEN=pick-a-word` in `.env` and run `npm run room`.

It prints:

- **The join page link**, for the projector: `http://<this laptop's Wi-Fi address>:8010/#word=pick-a-word`
- **The two `.env` lines** every crew needs: `ROOM=…` and `A2A_TOKEN=…`
- **A QR code** in the terminal. It opens the same join page.

Open the join page link in a browser and put it on the projector. It shows a large QR code, the two `.env` lines with a
**Copy** button, how to share an agent, and everyone in the room, updated every 5 seconds. People scan the QR code
with a phone and copy the lines into their laptop's `.env`.

The QR code holds the room word (after the `#`, so browsers never send it to a server). Show it to the room only.
Opened without the word, the join page shows no QR code and no guests until someone types the word.

## Join your own room

On the same laptop, your crew can use the room too. In `.env`:

```bash
ROOM=http://localhost:8010
A2A_TOKEN=pick-a-word
```

Restart `npm run web`. The board (`npm run board`) then shows a **Scan to join** QR code in its room strip. It uses
your Wi-Fi address, not `localhost`, so it works for others.

To try step 4 alone, share two agents with different names on different ports, each in its own terminal:

```bash
GUEST_NAME=poet GUEST_ABOUT="Writes a short four-line poem about any topic." GUEST_HOW="Write a four-line poem about the topic you get." A2A_PORT=8021 OWNER=Me npm run share
```

```bash
A2A_PORT=8022 OWNER=Me npm run share
```

## What the room does

| Route | Who | What |
|---|---|---|
| `GET /` | Anyone | The join page. Shows nothing secret on its own. |
| `GET /qr.svg` | With the word | The QR code. |
| `POST /join` | With the word | `npm run share` signs in every 30 s. The room reads the agent's card itself and keeps its name, its description (200 characters at most) and its owner. |
| `POST /leave` | With the word | Ctrl+C on `npm run share` takes the agent off the list at once. |
| `GET /guests` | With the word | Everyone heard from in the last 90 seconds. Crews read this. |

Two guests with the same name get `_2`, `_3` added, because tool names must be unique.

## Before the workshop

- **Check the venue Wi-Fi.** Some networks block laptop-to-laptop traffic. Start the room on one laptop and open its
  address on another laptop (or a phone on the same Wi-Fi). If the join page loads, A2A will work across the room.
  If it times out, use a different network, such as a phone hotspot for a small group.
- **More than one network** on the room laptop (Wi-Fi plus Ethernet, or a VPN)? The room uses the first address it
  finds and lists the others. Set `ROOM_HOST` to the right one: `ROOM_HOST=192.168.1.23 A2A_TOKEN=pick-a-word npm run room`.
- **Firewall:** when the computer asks whether Node.js may accept incoming connections, click **Allow**.
- **Port:** the room uses 8010. Set `ROOM_PORT` to change it.
