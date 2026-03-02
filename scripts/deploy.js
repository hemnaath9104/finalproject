const hre = require("hardhat");

async function main() {
  console.log("Deploying HospitalRecord contract...");

  // 1. Get the Contract Factory
  const HospitalRecord = await hre.ethers.getContractFactory("HospitalRecord");

  // 2. Deploy the Contract
  const hospitalRecord = await HospitalRecord.deploy();

  // 3. Wait for the deployment transaction to be mined
  await hospitalRecord.waitForDeployment();

  // 4. Get the deployed address
  const address = await hospitalRecord.getAddress();

  console.log("----------------------------------------------------");
  console.log("✅ Contract Deployed Successfully!");
  console.log("📜 Contract Address:", address);
  console.log("----------------------------------------------------");
  console.log("⚠️  SAVE THIS ADDRESS!");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});