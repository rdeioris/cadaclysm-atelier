// Keys for the 2D tool wait for the clicks made before them (plan ruling A). A click's release is
// a round trip to the worker; a key goes to the tool at once. So each key is held until every
// release sent before it is answered, and no longer: "click, Enter, click" gives the tool the
// first click, then Enter, then the second click, as the user made them. Pure: the page feeds it.
export class KeyHold {
    // onError(e): a held key that threw (the keys after it still run)
    constructor(onError = () => {}) {
        this.ups = new Set();    // the releases sent and not yet answered, by 2D event seq
        this.held = [];          // [{upto, fn}] in the order typed: fn waits for the releases <= upto
        this.onError = onError;
    }
    get busy() { return this.ups.size > 0; }
    // a release sent as 2D event `seq`
    sent(seq) { this.ups.add(seq); }
    // its answer (the tool has heard it); flush() then runs what waited on it
    answered(seq) { this.ups.delete(seq); }
    // `fn` once the releases sent up to 2D event `upto` are answered: now, when none is out
    key(upto, fn) { this.held.push({ upto, fn }); this.flush(); }
    flush() {
        while (this.held.length) {
            const { upto } = this.held[0];
            for (const s of this.ups) if (s <= upto) return;
            const { fn } = this.held.shift();
            try { fn(); } catch (e) { this.onError(e); }
        }
    }
    // the worker failed: no answer will come, nothing waits for one
    reset() { this.ups.clear(); this.held.length = 0; }
}

// The 2D tool's results, handled one at a time in the order they came (a result may be a promise:
// the Move tool's preview waits on the worker's transform). What changes the document from
// outside the tool (a field edit, a tool switch) goes through after(): behind the releases sent
// before it and the results they queued, so a drag let go just before is committed first and its
// commit (the moved piece as it was) cannot undo the edit. With nothing out it runs at once, and so
// it does when a step itself causes it (a save's blur commits the field being typed in, before the
// save). Pure: the page feeds it.
export class ToolQueue {
    // onError(e): a step that threw or rejected (the steps after it still run)
    constructor(onError = () => {}) {
        this.tail = Promise.resolve();
        this.onError = onError;
        this.pending = 0;        // steps queued and not yet settled
        this.inStep = false;     // a step's synchronous part is running
    }
    // `fn` in its turn, once every step queued before it has settled
    push(fn) {
        this.pending++;
        this.tail = this.tail.then(() => { this.inStep = true; try { return fn(); } finally { this.inStep = false; } })
            .catch((e) => this.onError(e)).finally(() => { this.pending--; });
        return this.tail;
    }
    // `fn` once the releases sent up to 2D event `upto` are answered (KeyHold `hold`) and the
    // tool results queued before then are handled
    after(hold, upto, fn) {
        hold.key(upto, () => {
            if (this.pending === 0 || this.inStep) { try { fn(); } catch (e) { this.onError(e); } }
            else this.push(fn);
        });
    }
}
