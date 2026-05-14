import { ethers } from "hardhat";
import { ZombieOwnership } from "../../typechain-types";

/**
 * Script pentru feeding pe "rare" (feature nou)
 *
 * Usage:
 *   CONTRACT_ADDRESS=0x... ZOMBIE_ID=0 RARE_DNA=7777777777777700 npm run interact:feedrare
 *
 * Notes:
 * - Zombie-ul trebuie să fie "ready" (cooldown trecut)
 * - Pe succes: zombie-ul părinte primește +2 level-uri și se creează un zombie nou
 */

async function main() {
  const contractAddress = process.env.CONTRACT_ADDRESS || "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";
  const zombieIdStr = process.env.ZOMBIE_ID;
  const rareDnaStr = process.env.RARE_DNA;

  if (!zombieIdStr || !rareDnaStr) {
    console.error("❌ Error: ZOMBIE_ID and RARE_DNA environment variables required");
    console.log("\nUsage:");
    console.log("  ZOMBIE_ID=0 RARE_DNA=7777777777777700 npm run interact:feedrare");
    process.exit(1);
  }

  const zombieId = BigInt(zombieIdStr);
  const rareDna = BigInt(rareDnaStr);

  console.log("🧟 Feeding on Rare...\n");
  console.log("Contract address:", contractAddress);
  console.log("Zombie ID:", zombieId.toString());
  console.log("Rare DNA:", rareDna.toString());

  const [owner] = await ethers.getSigners();
  console.log("Using account:", owner.address);

  const contract = (await ethers.getContractAt(
    "ZombieOwnership",
    contractAddress
  )) as unknown as ZombieOwnership;

  // Sanity checks
  const zombieOwner = await contract.ownerOf(zombieId);
  if (zombieOwner.toLowerCase() !== owner.address.toLowerCase()) {
    console.error("❌ Error: You don't own this zombie!");
    console.log("Zombie owner:", zombieOwner);
    console.log("Your address:", owner.address);
    process.exit(1);
  }

  const parentBefore = await contract.zombies(zombieId);
  console.log("\n📊 Parent zombie BEFORE:");
  console.log("  Name:", parentBefore.name);
  console.log("  Level:", parentBefore.level.toString());
  console.log("  ReadyTime:", parentBefore.readyTime.toString());

  const ownedBefore = await contract.getZombiesByOwner(owner.address);

  console.log("\n⏳ Feeding...");
  const tx = await contract.feedOnRare(zombieId, rareDna);
  console.log("Transaction hash:", tx.hash);
  await tx.wait();
  console.log("✅ Transaction confirmed!");

  const parentAfter = await contract.zombies(zombieId);
  const ownedAfter = await contract.getZombiesByOwner(owner.address);

  console.log("\n📊 Parent zombie AFTER:");
  console.log("  Level:", parentAfter.level.toString(), `(+${Number(parentAfter.level - parentBefore.level)})`);

  if (ownedAfter.length === ownedBefore.length) {
    console.log("\n⚠️  No new zombie detected (unexpected). Check cooldown and inputs.");
    return;
  }

  const newZombieId = ownedAfter[ownedAfter.length - 1];
  const newZombie = await contract.zombies(newZombieId);

  console.log("\n🆕 New zombie created:");
  console.log("  ID:", newZombieId.toString());
  console.log("  Name:", newZombie.name);
  console.log("  DNA:", newZombie.dna.toString());
  console.log("  Level:", newZombie.level.toString());
  console.log("  Skill:", newZombie.skill.toString());

  console.log("\nTip: rulează `npm run interact:get` ca să vezi tot.");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\n❌ Error:", error.message);
    process.exit(1);
  });
