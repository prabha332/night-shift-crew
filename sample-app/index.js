const fs = require('fs');

function complexFunction(a, b, c, d) {
    if (a) {
        if (b) {
            if (c) {
                if (d) {
                    console.log("Deeply nested");
                }
            }
        }
    }
    return a + b + c + d;
}

const unusedVar = "I am not used";

async function run() {
    console.log("Starting app");
    // Missing await
    await fs.promises.writeFile('test.txt', 'hello');

    try {
        throw new Error('oops');
    } catch (e) {
        // Empty catch block
    }
}

const dup1 = "API_KEY_12345";
const dup2 = "API_KEY_12345";

run().catch(console.error);
complexFunction(1, 2, 3, 4);