const hre = require("hardhat");

async function main() {
  console.log("Deploying MedicalRecordV2 contract...");

  // Fetch the compiled contract
  const MedicalRecord = await hre.ethers.getContractFactory("MedicalRecordV2");
  
  // Deploy the contract
  const medicalRecord = await MedicalRecord.deploy();
  
  // Wait for it to be mined (Ethers v6 syntax)
  await medicalRecord.waitForDeployment();

  // Get the deployed address
  const targetAddress = await medicalRecord.getAddress();
  
  console.log(`✅ MedicalRecordV2 successfully deployed to: ${targetAddress}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});