(function () {
"use strict";
// Destinations are encrypted (AES-256-GCM). The key is derived from the typed word
// (PBKDF2-SHA-256), so a URL can only be read by someone who knows its word.
// To add an entry, see HOW-TO-ADD-ENTRIES.txt (do not edit SALT / ITERATIONS afterwards).
const SALT = "QXrT5nn94Y/75a/BOmV8iA==";
const ITERATIONS = 100000;
const ENTRIES = [
    "9T40VTqJ/M67/hT4G1a6fxSWpW2Ts/GFrTU2Edl8lyP5pagQQdOwRdYazEeqG0qYLgXDXo4TkhXILVsdUPnnT4XJGVnwc4yqB42APw==",
    "PAmVPxk07A0MgEZ4tnY8VXSjjKatc9O7EcFyzo5mX+v7+T05syIWZeQePNWqCvmPgQbERutm1SMOAkaawtps0b5ORmUdEubScIz89VIzJmHocy+4R4g=",
    "kaudR2wLN8Ktep2Qu6TLdOWwDto+175R+6cYMiThMWzHsWHuk5mcbNhp2n0RjqvjKUu+SFngPBpVkc0wb1CdUK8+WJlHyGgCoByfN9DLM8r9lFUtFNJLbxHirxfIrNlI0Fzfg5KkWew2JkSPPvE=",
    "/t7MNsLhs4V5k4tBREbPXnyE9pnU5HSXJGI6bumpAQ3QjDJ6pSrO3Ipad68ZzWAVDrkhryb9aamQzTkQbUA5Bg==",
    "BKp2AlxMcNfd6ysFKCY1E0wQ5e5mpH5vwoNFwQYO5IDB4ZsfnwmvxhLk8ApLbrX7osCg+uO/rSp3DmPBioKQc7aS7y4=",
    "T2131vRDEbRwa4uKg8fzE6tKAdv9kcD5EP3er/Xxlvk5V+iD4sci96RjDQsNCxG+DarylmG6Dj2YgKU0P7AH5Rm4",
    "4pgBveBQklVFhTsFsxRdv7AZVNO/gJVISOSFiOef3ZY93wmnJN1SBd1lVy2WkOLEaj4w0m6/nG0i4Qe5",
    "vx93gEF0rEWOlBobtoi0V7PoP0iKnvnIrI+NABLfUeGVMN2glABe8y9stdyV1Txwjfj+ycFCl8MuUuBAuwQu",
    "c8YaD1c9Z+qX7e9bqd2B5+Dq6EEp3pOXAFlAdM/sqMZk5epnYtkTSvfC9C5JP9qQHyN4kmApWed7F/lDYA==",
    "WlY50cOQLRXMAxmCTIQJ0PyBju1oh12et+m0MvnfztSNnhzHHyZEIHj+WHsUq3psq6i7Xk8hzFyzniLuWwQ=",
    "WlY50cOQLRXMAxmCTIQJ0PyBju1oh12et+m0MvnfztSNnhzHHyZEIHj+WHsUq3psq6i7Xk8hzFyzniLuWwQ=",
];

const form = document.getElementById("gate-form");
const input = document.getElementById("gate-input");
const error = document.getElementById("gate-error");
const button = document.getElementById("gate-button");

const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function findDestination(word) {
  const enc = new TextEncoder();
  const base = await crypto.subtle.importKey("raw", enc.encode(word), "PBKDF2", false, ["deriveKey"]);
  const key = await crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: b64(SALT), iterations: ITERATIONS, hash: "SHA-256" },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["decrypt"]
  );
  for (const entry of ENTRIES) {
    const data = b64(entry);
    try {
      const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: data.slice(0, 12) }, key, data.slice(12));
      return new TextDecoder().decode(plain);
    } catch (e) {
      // wrong word for this entry: try the next one
    }
  }
  return null;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  // Case-insensitive, ignores spaces around the word
  const word = input.value.trim().toLowerCase().normalize("NFC");
  button.disabled = true;
  error.hidden = true;
  let target = null;
  try {
    target = await findDestination(word);
  } catch (e) {}
  button.disabled = false;
  if (target) {
    input.value = "";
    // Not using "noopener" in the features: it makes window.open() return null even on success.
    const tab = window.open(target, "_blank");
    if (tab) tab.opener = null; // the new page cannot access this one
    else location.assign(target); // new tab blocked by the browser: open in this tab instead
  } else {
    error.hidden = false;
    input.select();
  }
});
})();
