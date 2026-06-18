/**
 * Tennessine State Syncer
 * A light, reactive state synchronizer that bonds state across different browser tabs,
 * iFrames, and workers in real time using the BroadcastChannel API.
 *
 * Author: Fernando Trasviña
 * License: MIT
 */

let counter = 0;

class Tennessine {
    /**
     * @param {string} channelName The BroadcastChannel name to bond instances together.
     * @param {Object} [initialState={}] Initial state object.
     */
    constructor(channelName, initialState = {}) {
        if (!channelName || typeof channelName !== 'string') {
            throw new Error('Tennessine requires a valid string for channelName.');
        }

        this.channelName = channelName;
        this.state = initialState;
        this.version = Date.now() * 1000 + (counter++ % 1000);
        this.listeners = new Set();

        // Check if BroadcastChannel is available (supports Node.js global and browsers)
        const hasBroadcastChannel = typeof BroadcastChannel !== 'undefined';
        this.channel = hasBroadcastChannel ? new BroadcastChannel(channelName) : null;

        if (this.channel) {
            this.channel.onmessage = (event) => {
                const { state, version } = event.data;
                
                // Only update if the received version is newer (conflict resolution)
                if (version > this.version) {
                    this.state = state;
                    this.version = version;
                    this._notify();
                }
            };
        }
    }

    /**
     * Get the current state.
     * @returns {Object}
     */
    getState() {
        return this.state;
    }

    /**
     * Update the state. Can accept a partial state object or a reducer function.
     * @param {Object|Function} update Partial state updates or updater function.
     */
    setState(update) {
        let nextState;
        if (typeof update === 'function') {
            nextState = update(this.state);
        } else {
            nextState = Object.assign({}, this.state, update);
        }

        this.state = nextState;
        this.version = Date.now() * 1000 + (counter++ % 1000);

        // Broadcast changes
        if (this.channel) {
            this.channel.postMessage({
                state: this.state,
                version: this.version
            });
        }

        this._notify();
    }

    /**
     * Subscribe to state updates.
     * @param {Function} listener Callback function receiving the new state.
     * @returns {Function} Unsubscribe function.
     */
    subscribe(listener) {
        if (typeof listener !== 'function') {
            throw new Error('Listener must be a function.');
        }
        
        this.listeners.add(listener);
        
        // Return unsubscribe trigger
        return () => {
            this.listeners.delete(listener);
        };
    }

    /**
     * Closes the BroadcastChannel link.
     */
    disconnect() {
        if (this.channel) {
            this.channel.close();
            this.channel = null;
        }
        this.listeners.clear();
    }

    /**
     * Notify all local subscribers of the state change.
     * @private
     */
    _notify() {
        for (const listener of this.listeners) {
            try {
                listener(this.state);
            } catch (err) {
                console.error('Error in Tennessine state subscriber:', err);
            }
        }
    }
}

module.exports = Tennessine;
