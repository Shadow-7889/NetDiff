
import nextEnv from "@next/env";

const { loadEnvConfig } = nextEnv;
loadEnvConfig(process.cwd());

const username = process.env.ADMIN_USERNAME;
const encodedHash = process.env.ADMIN_PASSWORD_HASH_B64;

let decodedHash = "";

try {
  decodedHash = Buffer.from(encodedHash || "", "base64").toString("utf8");
} catch {
  decodedHash = "";
}

console.log("\n--- NetDiff Authentication Diagnostics ---");
console.log("Username configured:", Boolean(username));
console.log("Username matches admin:", username === "admin");
console.log("Base64 hash configured:", Boolean(encodedHash));
console.log("Decoded hash length:", decodedHash.length);
console.log(
  "Decoded bcrypt format valid:",
  /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/.test(decodedHash)
);
console.log(
  "Session secret configured:",
  Boolean(process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 32)
);
console.log("------------------------------------------");
