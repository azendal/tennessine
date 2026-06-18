# Tennessine ⚛️

A light, reactive state synchronizer that bonds state across different browser tabs, iFrames, and Web Workers in real time using the native **BroadcastChannel API**.

**Tennessine** ensures that state updates in one window or tab instantly reflect in all other open instances under the same channel. It features built-in version conflict resolution to handle fast concurrent writes, keeping tab states in a consistent equilibrium.

---

## Features

*   **Real-time Cross-Context Sync:** Synchronizes states across tabs, iFrames, and Web Workers instantly.
*   **Conflict Resolution:** Uses microsecond-precision monotonic versioning to guarantee that the newest update always wins, avoiding infinite message loopbacks.
*   **Reactive Subscriptions:** Bind custom callbacks that fire locally whenever the state updates (either locally or via remote sync).
*   **Isomorphic Safety:** Safe for Server-Side Rendering (SSR) environments like Next.js (gracefully falls back if `BroadcastChannel` is unavailable on the server).
*   **Zero Dependencies:** Light, tiny, and fast.

---

## Installation

```bash
npm install tennessine
```

---

## Quick Start

### Tab 1 (Writer)
```javascript
const Tennessine = require('tennessine');

// Create a state syncer bonded to the 'user_session' channel
const syncer = new Tennessine('user_session', { loggedIn: false, username: null });

// Update the state (this automatically broadcasts to all other tabs)
syncer.setState({ loggedIn: true, username: 'azendal' });
```

### Tab 2 (Reader / UI)
```javascript
const Tennessine = require('tennessine');

const syncer = new Tennessine('user_session', { loggedIn: false, username: null });

// Subscribe to updates (fires when local OR remote changes occur)
const unsubscribe = syncer.subscribe((state) => {
    console.log('State updated in another tab:', state);
    if (state.loggedIn) {
        updateUI(state.username);
    }
});

// To stop listening later:
// unsubscribe();
```

---

## API Documentation

### `new Tennessine(channelName, initialState)`
*   `channelName` (string, required): The unique channel name to bond instances together.
*   `initialState` (Object, optional): Starting state configuration.

### `.getState()`
Returns the current local state object.

### `.setState(update)`
Updates the local state and broadcasts changes.
*   `update` (Object|Function): Can be a partial state object (merged using `Object.assign`) or a reducer function that receives the current state and returns the next state:
    ```javascript
    syncer.setState((state) => ({ count: state.count + 1 }));
    ```

### `.subscribe(listener)`
Registers a subscriber callback. Returns an `unsubscribe` function.
*   `listener` (Function): Callback that receives the updated state: `(state) => { ... }`.

### `.disconnect()`
Closes the underlying `BroadcastChannel` port and clears all event listeners.

---

## License

[MIT](LICENSE)
