const hre = require("hardhat");

async function main() {
  console.log("Deploying MyNFT contract...");

  const MyNFT = await hre.ethers.getContractFactory("MyNFT");
  const myNFT = await MyNFT.deploy();

  await myNFT.waitForDeployment();

  const address = await myNFT.getAddress();
  console.log("MyNFT deployed to:", address);

  // Save the contract address to a file for frontend
  const fs = require("fs");
  const contractsDir = __dirname + "/../frontend/src/contracts";

  if (!fs.existsSync(contractsDir)) {
    fs.mkdirSync(contractsDir, { recursive: true });
  }

  fs.writeFileSync(
    contractsDir + "/contract-address.json",
    JSON.stringify({ MyNFT: address }, undefined, 2)
  );

  // Copy the ABI to frontend
  const MyNFTArtifact = await hre.artifacts.readArtifact("MyNFT");

  fs.writeFileSync(
    contractsDir + "/MyNFT.json",
    JSON.stringify(MyNFTArtifact, null, 2)
  );

  console.log("Contract address and ABI saved to frontend/src/contracts/");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
