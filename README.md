# Nitra AI Chat Widget (Quasar + Vue 3)

A floating, embeddable chat widget built with **Quasar (Vue 3 + Vite)**.  
It shows a **Thinking…** placeholder before responses, renders messages with a **typewriter** effect, supports **i18n**, displays **product cards** in a horizontal scroller, and offers **suggestion chips** that post follow-up prompts.

---


## 🎥 Demo

# Demo

[![Watch the video](https://img.youtube.com/vi/CH82ZukiWF4/0.jpg)](https://youtu.be/CH82ZukiWF4)



---

## ✨ Features

- Floating launcher & minimizable chat window (bottom-right)
- **Thinking…** placeholder → **typewriter** AI response
- **Suggestion chips** parsed from `Suggested Question:` lines
- **Product scroller** with snap-scroll and arrow controls
- **vue-i18n** for all UI texts (title, subtitle, placeholder, Thinking…, Upload Supplier, etc.)
- **Font Awesome 6 Free** icons via `<q-icon name="fa-solid fa-...">`
- Responsive (clamped width/height for mobile/desktop)

---

## 🧱 Tech Stack

- **Vue 3**, **Quasar**, **Vite**
- **vue-i18n**
- **Font Awesome Free 6**

---

## 🚀 Getting Started

### 1) Install

```bash
yarn
# or
npm install
```

### 2) Dev Server

```bash
quasar dev
```

### 3) Production Build

```bash
quasar build
```

### 4) Lint / Format (optional)

```bash
yarn lint && yarn format
# or
npm run lint && npm run format
```

---

## 🗂️ Project Structure (high-level)

```text
src/
  components/
    FloatingChat.vue       # Launcher + container
    ChatWindow.vue         # Header, body, footer, quick actions
    ChatBubble.vue         # Bubbles, product scroller, suggestion chips
    ProductScroller.vue    # Horizontal card carousel (snap + arrows)
    ProductCard.vue        # Product tile (image/meta/CTA)
  stores/
    chatStore.js           # Mock Q→A map (demo data)
  utils/
    parseProducts.js       # Extracts product info from text
    parseSuggestions.js    # Extracts “Suggested Question:” lines
  i18n/
    index.js               # vue-i18n instance & messages
```

> Paths can be adapted to your setup; names above match this project’s convention.

---

## 🌍 Internationalization (vue-i18n)

- Global i18n instance (e.g., `useI18n({ useScope: 'global' })`).
- Locale persisted in `localStorage` and restored on mount.
- Common keys:
  - `title` → “Nitra AI”
  - `subtitle` → “Hi there, How can we help?”
  - `placeholder` → “Say something…”
  - `welcome` → “Welcome to Nitra AI!”
  - `thinking` → “Thinking…”
  - `uploadSupplier` → “Upload your supplier list”

Bubbles may store both a translation **key** (`tKey`) and **rendered text** so messages can re-translate when the locale changes.

---

## 🤖 Response Flow (Demo with Mock)

This demo uses **mock data** in `chatStore.js`:

1. When a user posts a message (or clicks a suggestion), UI first pushes a temporary **“Thinking…”** bubble.
2. The app looks up a canned response in `chatStore.js` by the exact question string.
3. The temporary **“Thinking…”** bubble is replaced by a **typewriter** assistant response.
4. If present, **suggestion chips** render under that assistant message; clicking a chip posts it as the next user input and repeats the flow.
5. If the response contains product blocks, they are parsed into cards and shown in the **ProductScroller**.

> To hook up a real backend, replace the lookup with your API call while keeping the same UI sequence.

---

## 🛒 Product Cards & Scroller

- Assistant text embeds product specs (Name, Price, Vendor, Brand, Product Link, Image Link).
- `parseProducts.js` converts text → structured array used by **ProductScroller.vue**.
- The scroller:
  - Uses **CSS scroll-snap** and smooth scrolling
  - Provides left/right navigation buttons
  - Supports passive wheel/trackpad gestures
- Default card width is **180px** (RWD reduces to **160px** on small screens).  
  You can override via `cardWidth` prop.

---

## 💡 Suggestion Chips

- `parseSuggestions.js` extracts lines such as:

```text
Suggested Question: Would you like me to place an order…?
```

- Chips render beneath the assistant bubble.
- Clicking a chip posts it as the next user message (same flow as typing).

---

## 🎨 Icons (Font Awesome)

1. Install dependency (already present in this project):

```bash
yarn add @fortawesome/fontawesome-free
# or
npm i @fortawesome/fontawesome-free
```

2. Import CSS once (e.g., in a Quasar boot file or your main entry):

```js
import '@fortawesome/fontawesome-free/css/all.min.css'
```

3. Use with Quasar:

```html
<q-icon name="fa-solid fa-xmark" />
<q-icon name="fa-solid fa-location-arrow" />
<q-icon name="fa-solid fa-paperclip" />
<q-icon name="fa-solid fa-wand-magic-sparkles" />
```

---

## 🔌 Swap to a Real Backend

- Replace the `chatStore.js` lookup with an API call.
- Keep the UX:
  1. Push **Thinking…**
  2. Replace with **typewriter** output on response
  3. Optionally include `Suggested Question:` lines for chips
  4. Optionally include product specs for the scroller

---

## 🧪 Troubleshooting

- **Icons don’t show**  
  Ensure the FA CSS is imported once and `<q-icon name="fa-solid fa-...">` is used.

- **No products displayed**  
  Verify assistant content matches the parser’s expected format (markdown bullets with Product/Image links).

- **No suggestion chips**  
  Lines must start with `Suggested Question:` or `Suggestion Question:` (case-insensitive).

- **i18n not switching**  
  Confirm the selected locale is saved/restored and that keys exist in all locales.

---

## 📜 Scripts (from `package.json`)

```json
{
  "scripts": {
    "dev": "quasar dev",
    "build": "quasar build",
    "lint": "eslint --ext .js,.vue src",
    "format": "prettier --write \"src/**/*.{js,vue,scss,css,md}\""
  }
}
```

---

## 📄 License
