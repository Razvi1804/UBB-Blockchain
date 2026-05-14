import { ethers } from "hardhat";
import { ZombieOwnership } from "../../typechain-types";

/**
 * Script pentru cumpărarea unui skill (feature nou)
 *
 * Usage:
 *   CONTRACT_ADDRESS=0x... ZOMBIE_ID=0 SKILL_ID=3 npm run interact:buyskill
 *
 * Requirements:
 * - Zombie-ul trebuie să fie nivel 2+
 * - Trebuie să fii owner-ul zombie-ului
 * - Fee-ul default este 0.002 ETH (configurabil de contract owner)
 */

async function main() {
  const contractAddress = process.env.CONTRACT_ADDRESS || "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";
  const zombieIdStr = process.env.ZOMBIE_ID;
  const skillIdStr = process.env.SKILL_ID;

  if (!zombieIdStr || !skillIdStr) {
    console.error("❌ Error: ZOMBIE_ID and SKILL_ID environment variables required");
    console.log("\nUsage:");
    console.log("  ZOMBIE_ID=0 SKILL_ID=3 npm run interact:buyskill");
    process.exit(1);
  }

  const zombieId = BigInt(zombieIdStr);
  const skillId = Number(skillIdStr);

  if (!Number.isInteger(skillId) || skillId <= 0 || skillId > 255) {
    console.error("❌ Error: SKILL_ID must be an integer between 1 and 255");
    process.exit(1);
  }

  console.log("🛒 Buying Skill...\n");
  console.log("Contract address:", contractAddress);
  console.log("Zombie ID:", zombieId.toString());
  console.log("Skill ID:", skillId);

  const [owner] = await ethers.getSigners();
  console.log("Using account:", owner.address);

  const contract = (await ethers.getContractAt(
    "ZombieOwnership",
    contractAddress
  )) as unknown as ZombieOwnership;

  // Ownership check
  const zombieOwner = await contract.ownerOf(zombieId);
  if (zombieOwner.toLowerCase() !== owner.address.toLowerCase()) {
    console.error("❌ Error: You don't own this zombie!");
    console.log("Zombie owner:", zombieOwner);
    console.log("Your address:", owner.address);
    process.exit(1);
  }

  const zombieBefore = await contract.zombies(zombieId);
  console.log("\n📊 Zombie BEFORE:");
  console.log("  Name:", zombieBefore.name);
  console.log("  Level:", zombieBefore.level.toString());
  console.log("  Current Skill:", zombieBefore.skill.toString());

  const fee = await contract.skillFee();
  console.log("\n💰 Skill fee:", ethers.formatEther(fee), "ETH");

  const balance = await ethers.provider.getBalance(owner.address);
  if (balance < fee) {
    console.error("❌ Error: Insufficient balance!");
    console.log("Required:", ethers.formatEther(fee), "ETH");
    console.log("Your balance:", ethers.formatEther(balance), "ETH");
    process.exit(1);
  }

  console.log("\n⏳ Purchasing...");
  const tx = await contract.buySkill(zombieId, skillId, { value: fee });
  console.log("Transaction hash:", tx.hash);
  await tx.wait();
  console.log("✅ Transaction confirmed!");

  const zombieAfter = await contract.zombies(zombieId);
  console.log("\n🎉 Skill purchased successfully!\n");
  console.log("📊 Zombie AFTER:");
  console.log("  Level:", zombieAfter.level.toString());
  console.log("  Skill:", zombieAfter.skill.toString());
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\n❌ Error:", error.message);
    process.exit(1);
  });
