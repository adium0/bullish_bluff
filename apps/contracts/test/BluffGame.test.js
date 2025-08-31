const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("BluffGame", function () {
  let bluffGame;
  let owner;
  let player1;
  let player2;
  let player3;
  let player4;
  let player5;
  let player6;
  let player7;

  const buyInAmount = ethers.parseEther("0.1");

  beforeEach(async function () {
    [owner, player1, player2, player3, player4, player5, player6, player7] = await ethers.getSigners();

    const BluffGame = await ethers.getContractFactory("BluffGame");
    bluffGame = await BluffGame.deploy();
  });

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      expect(await bluffGame.owner()).to.equal(owner.address);
    });

    it("Should have correct initial state", async function () {
      expect(await bluffGame.gameActive()).to.equal(false);
      expect(await bluffGame.totalPool()).to.equal(0);
      expect(await bluffGame.getPlayerCount()).to.equal(0);
      expect(await bluffGame.maxPlayers()).to.equal(6);
    });
  });

  describe("Joining Game", function () {
    it("Should allow players to join with correct buy-in", async function () {
      await bluffGame.connect(player1).joinGame(buyInAmount, { value: buyInAmount });

      expect(await bluffGame.joined(player1.address)).to.equal(true);
      expect(await bluffGame.getPlayerCount()).to.equal(1);
      expect(await bluffGame.totalPool()).to.equal(buyInAmount);
      expect(await bluffGame.players(0)).to.equal(player1.address);
    });

    it("Should emit PlayerJoined event", async function () {
      await expect(bluffGame.connect(player1).joinGame(buyInAmount, { value: buyInAmount }))
        .to.emit(bluffGame, "PlayerJoined")
        .withArgs(player1.address, buyInAmount);
    });

    it("Should not allow joining twice", async function () {
      await bluffGame.connect(player1).joinGame(buyInAmount, { value: buyInAmount });

      await expect(
        bluffGame.connect(player1).joinGame(buyInAmount, { value: buyInAmount })
      ).to.be.revertedWithCustomError(bluffGame, "PlayerAlreadyJoined");
    });

    it("Should not allow joining with wrong amount", async function () {
      await expect(
        bluffGame.connect(player1).joinGame(buyInAmount, { value: ethers.parseEther("0.05") })
      ).to.be.revertedWithCustomError(bluffGame, "InvalidBuyIn");
    });

    it("Should not allow more than max players", async function () {
      // Join 6 players
      for (let i = 0; i < 6; i++) {
        const player = [player1, player2, player3, player4, player5, player6][i];
        await bluffGame.connect(player).joinGame(buyInAmount, { value: buyInAmount });
      }

      // Try to join 7th player
      await expect(
        bluffGame.connect(player7).joinGame(buyInAmount, { value: buyInAmount })
      ).to.be.revertedWith("Max players reached");
    });
  });

  describe("Starting Game", function () {
    beforeEach(async function () {
      await bluffGame.connect(player1).joinGame(buyInAmount, { value: buyInAmount });
      await bluffGame.connect(player2).joinGame(buyInAmount, { value: buyInAmount });
    });

    it("Should allow owner to start game", async function () {
      await expect(bluffGame.startGame())
        .to.emit(bluffGame, "GameStarted")
        .withArgs([player1.address, player2.address], buyInAmount);

      expect(await bluffGame.gameActive()).to.equal(true);
      expect(await bluffGame.buyIn()).to.equal(buyInAmount);
    });

    it("Should not allow non-owner to start game", async function () {
      await expect(bluffGame.connect(player1).startGame())
        .to.be.revertedWithCustomError(bluffGame, "OnlyBackend");
    });

    it("Should not allow starting with less than 2 players", async function () {
      // Reset and join only one player
      await bluffGame.resetGame();
      await bluffGame.connect(player1).joinGame(buyInAmount, { value: buyInAmount });

      await expect(bluffGame.startGame()).to.be.revertedWith("Need at least 2 players");
    });

    it("Should not allow starting twice", async function () {
      await bluffGame.startGame();

      await expect(bluffGame.startGame())
        .to.be.revertedWithCustomError(bluffGame, "GameAlreadyActive");
    });
  });

  describe("Ending Game", function () {
    beforeEach(async function () {
      await bluffGame.connect(player1).joinGame(buyInAmount, { value: buyInAmount });
      await bluffGame.connect(player2).joinGame(buyInAmount, { value: buyInAmount });
      await bluffGame.startGame();
    });

    it("Should allow owner to end game with winners", async function () {
      const winners = [player1.address, player2.address];

      await expect(bluffGame.endGame(winners))
        .to.emit(bluffGame, "GameEnded")
        .withArgs(winners, buyInAmount * 2n);

      expect(await bluffGame.gameActive()).to.equal(false);
      expect(await bluffGame.getWinners()).to.deep.equal(winners);
    });

    it("Should not allow non-owner to end game", async function () {
      const winners = [player1.address, player2.address];

      await expect(bluffGame.connect(player1).endGame(winners))
        .to.be.revertedWithCustomError(bluffGame, "OnlyBackend");
    });

    it("Should not allow ending with no winners", async function () {
      await expect(bluffGame.endGame([]))
        .to.be.revertedWithCustomError(bluffGame, "NoWinners");
    });

    it("Should not allow more than 3 winners", async function () {
      const winners = [player1.address, player2.address, player3.address, player4.address];

      await expect(bluffGame.endGame(winners))
        .to.be.revertedWithCustomError(bluffGame, "InvalidWinnerCount");
    });
  });

  describe("Payout", function () {
    beforeEach(async function () {
      await bluffGame.connect(player1).joinGame(buyInAmount, { value: buyInAmount });
      await bluffGame.connect(player2).joinGame(buyInAmount, { value: buyInAmount });
      await bluffGame.startGame();
      await bluffGame.endGame([player1.address, player2.address]);
    });

    it("Should distribute payouts to winners", async function () {
      const initialBalance1 = await ethers.provider.getBalance(player1.address);
      const initialBalance2 = await ethers.provider.getBalance(player2.address);

      await bluffGame.payout();

      const finalBalance1 = await ethers.provider.getBalance(player1.address);
      const finalBalance2 = await ethers.provider.getBalance(player2.address);

      expect(finalBalance1).to.be.gt(initialBalance1);
      expect(finalBalance2).to.be.gt(initialBalance2);
    });

    it("Should emit Payout events", async function () {
      await expect(bluffGame.payout())
        .to.emit(bluffGame, "Payout")
        .withArgs(player1.address, buyInAmount)
        .and.to.emit(bluffGame, "Payout")
        .withArgs(player2.address, buyInAmount);
    });

    it("Should reset game after payout", async function () {
      await bluffGame.payout();

      expect(await bluffGame.gameActive()).to.equal(false);
      expect(await bluffGame.getPlayerCount()).to.equal(0);
      expect(await bluffGame.totalPool()).to.equal(0);
      expect(await bluffGame.joined(player1.address)).to.equal(false);
      expect(await bluffGame.joined(player2.address)).to.equal(false);
    });

    it("Should not allow payout without winners", async function () {
      // Reset and try to payout without setting winners
      await bluffGame.resetGame();
      await expect(bluffGame.payout())
        .to.be.revertedWithCustomError(bluffGame, "NoWinners");
    });
  });

  describe("Game Reset", function () {
    beforeEach(async function () {
      await bluffGame.connect(player1).joinGame(buyInAmount, { value: buyInAmount });
      await bluffGame.connect(player2).joinGame(buyInAmount, { value: buyInAmount });
      await bluffGame.startGame();
    });

    it("Should allow owner to reset game", async function () {
      await expect(bluffGame.resetGame())
        .to.emit(bluffGame, "GameReset");

      expect(await bluffGame.gameActive()).to.equal(false);
      expect(await bluffGame.getPlayerCount()).to.equal(0);
      expect(await bluffGame.totalPool()).to.equal(0);
    });

    it("Should not allow non-owner to reset game", async function () {
      await expect(bluffGame.connect(player1).resetGame())
        .to.be.revertedWith("Ownable: caller is not the owner");
    });
  });

  describe("View Functions", function () {
    beforeEach(async function () {
      await bluffGame.connect(player1).joinGame(buyInAmount, { value: buyInAmount });
      await bluffGame.connect(player2).joinGame(buyInAmount, { value: buyInAmount });
    });

    it("Should return correct players", async function () {
      const players = await bluffGame.getPlayers();
      expect(players).to.deep.equal([player1.address, player2.address]);
    });

    it("Should return correct player count", async function () {
      expect(await bluffGame.getPlayerCount()).to.equal(2);
    });

    it("Should check if address is player", async function () {
      expect(await bluffGame.isPlayer(player1.address)).to.equal(true);
      expect(await bluffGame.isPlayer(player3.address)).to.equal(false);
    });
  });
});
