const hre = require("hardhat");

async function main() {
  console.log("Deploying BluffGame contract...");

  const BluffGame = await hre.ethers.getContractFactory("BluffGame");
  const bluffGame = await BluffGame.deploy();

  await bluffGame.waitForDeployment();

  const address = await bluffGame.getAddress();
  console.log("BluffGame deployed to:", address);

  // Verify the contract on Snowtrace
  if (hre.network.name === "fuji") {
    console.log("Waiting for block confirmations...");
    await bluffGame.deploymentTransaction().wait(6);
    await verify(address, []);
  }
}

async function verify(contractAddress, args) {
  console.log("Verifying contract...");
  try {
    await hre.run("verify:verify", {
      address: contractAddress,
      constructorArguments: args,
    });
  } catch (e) {
    if (e.message.toLowerCase().includes("already verified")) {
      console.log("Already verified!");
    } else {
      console.log(e);
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
