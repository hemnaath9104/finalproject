const hre = require("hardhat");

async function main() {
  const contractAddress = "0x27A733Fa8d6e759dd5f3Aaa34dc872eaC996d0D3";
  
  // Get the deployed contract
  const MedicalRecord = await hre.ethers.getContractAt("MedicalRecordV2", contractAddress);
  
  // Get your Ganache Account 0 (which is the Admin/Owner)
  const [owner] = await hre.ethers.getSigners();
  
  console.log(`Authorizing wallet ${owner.address} as a Hospital...`);
  
  // Call the authorize function
  const tx = await MedicalRecord.authorizeHospital(owner.address);
  await tx.wait();
  
  console.log("✅ Hospital successfully authorized! You can now add records.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});