#!/usr/bin/env node
// Usage: node add-entry.js [js/portal.js] "motdepasse" "https://url-de-destination"
// Prints one line to paste inside the ENTRIES array of js/portal.js.
// Needs only Node.js (no npm install). The salt and iteration count are read from js/portal.js.
const fs = require("fs");
const crypto = require("crypto");

const args = process.argv.slice(2);
let file = "js/portal.js";
if (args.length === 3) file = args.shift();
if (args.length !== 2) {
  console.error('Usage: node add-entry.js [js/portal.js] "password" "https://url"');
  process.exit(1);
}
const [password, url] = args;

const html = fs.readFileSync(file, "utf8");
const salt = /const SALT = "([^"]+)"/.exec(html);
const iter = /const ITERATIONS = (\d+)/.exec(html);
if (!salt || !iter) {
  console.error("SALT / ITERATIONS not found in " + file);
  process.exit(1);
}

// Same normalisation as the page: trimmed, lower case, Unicode NFC
const norm = password.trim().toLowerCase().normalize("NFC");
const key = crypto.pbkdf2Sync(norm, Buffer.from(salt[1], "base64"), Number(iter[1]), 32, "sha256");
const iv = crypto.randomBytes(12);
const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
const ct = Buffer.concat([cipher.update(url, "utf8"), cipher.final()]);
const blob = Buffer.concat([iv, ct, cipher.getAuthTag()]); // WebCrypto expects ciphertext || tag
console.log('    "' + blob.toString("base64") + '",');
