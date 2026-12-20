
import bcrypt from "bcryptjs";
import readline from "node:readline";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

rl.question("Enter your new administrator password: ", async (password) => {
  if (!password || password.length < 12) {
    console.log("Password must contain at least 12 characters.");
    rl.close();
    return;
  }

  try {
    const hash = await bcrypt.hash(password, 12);
    const encodedHash = Buffer.from(hash, "utf8").toString("base64");

    console.log("\nYour Base64-encoded password hash:\n");
    console.log(encodedHash);

    console.log("\nCopy this value into ADMIN_PASSWORD_HASH_B64.");
  } catch (error) {
    console.error("Hash generation failed:", error);
  }

  rl.close();
});
