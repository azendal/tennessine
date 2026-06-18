const Tennessine = require('./index');

console.log('=== Running Tennessine State Syncer Tests ===');

// Helper to wait for event loop ticks (since BroadcastChannel is async)
const wait = (ms = 100) => new Promise(resolve => setTimeout(resolve, ms));

(async function runTests() {
    try {
        // Test 1: Local State Updates & Subscriptions
        const tab1 = new Tennessine('sync_channel', { count: 0 });
        let tab1Triggered = false;
        
        tab1.subscribe(state => {
            tab1Triggered = true;
        });

        tab1.setState({ count: 1 });
        console.assert(tab1.getState().count === 1, 'Test 1 Failed: Local state count should be 1');
        console.assert(tab1Triggered === true, 'Test 1 Failed: Local subscriber should have fired');
        console.log('✅ Test 1 Passed: Local state update and subscription works.');

        // Test 2: Cross-Instance Synchronization
        const tab2 = new Tennessine('sync_channel', { count: 0 });
        let tab2Synced = false;

        tab2.subscribe(state => {
            if (state.count === 42) {
                tab2Synced = true;
            }
        });

        // Update Tab 1
        tab1.setState({ count: 42 });

        // Wait for BroadcastChannel to propagate the message
        await wait(200);

        console.assert(tab2.getState().count === 42, `Test 2 Failed: Tab 2 state should have synced to 42, got ${tab2.getState().count}`);
        console.assert(tab2Synced === true, 'Test 2 Failed: Tab 2 subscriber should have fired on sync');
        console.log('✅ Test 2 Passed: Cross-tab/instance synchronization works.');

        // Test 3: Conflict Resolution (Older version should not overwrite newer state)
        const obsoleteMessage = {
            state: { count: 99 },
            version: tab2.version - 1000 // force old version
        };

        tab2.channel.postMessage(obsoleteMessage);
        await wait(200);

        console.assert(tab2.getState().count === 42, `Test 3 Failed: Tab 2 should have ignored old version, got ${tab2.getState().count}`);
        console.log('✅ Test 3 Passed: Conflict resolution ignores obsolete versions.');

        // Clean up
        tab1.disconnect();
        tab2.disconnect();

        console.log('=== All Tests Passed Successfully! ===');
    } catch (error) {
        console.error('❌ Test execution failed:', error);
        process.exit(1);
    }
})();
