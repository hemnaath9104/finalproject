require("@nomicfoundation/hardhat-ethers");

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: "0.8.19", // Make sure this matches your contract's pragma
  networks: {
    localhost: {
      url: "http://127.0.0.1:7545", // This tells Hardhat to talk to Ganache!
    },
  },
};