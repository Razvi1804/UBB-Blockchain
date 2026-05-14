import { ethers } from "hardhat";

/**
 * Script pentru fast-forward timp pe Hardhat local (ajută la cooldown).
 *
 * Usage:
 *   SECONDS=86400 npm run interact:ff
 */

async function main() {
  const secondsStr = process.env.SECONDS || "86400";
  const seconds = Number(secondsStr);

  if (!Number.isFinite(seconds) || seconds <= 0) {
    console.error("❌ Error: SECONDS must be a positive number");
    process.exit(1);
  }

  console.log("⏩ Fast-forwarding time...");
  console.log("Seconds:", seconds);

  await ethers.provider.send("evm_increaseTime", [seconds]);
  await ethers.provider.send("evm_mine", []);

  const block = await ethers.provider.getBlock("latest");
  console.log("✅ Done. New block timestamp:", block?.timestamp);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\n❌ Error:", error.message);
    process.exit(1);
  });
