
const cache = {};

function get(key) {
    if (cache[key]) {
        return cache[key];
    } else {
        // Commented out code
        // return null;
    }
}

function set(key, val) {
    cache[key] = val;
}

// unused import
const fs = require('fs');

function complex() {
    if (true) {
        if (true) {
            if (true) {
                if (true) {
                    if (true) {
                        return 1;
                    }
                }
            }
        }
    }
}
