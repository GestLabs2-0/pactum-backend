import { NotFoundException } from "@nestjs/common";

import { MarketplacesCore } from "@/src/marketplacesService/app/marketplacesCore";
import type { Marketplace } from "@/src/marketplacesService/entities/marketplace.entity";
import type {
  ForMarketplacesRepo,
  MarketplaceDetail,
} from "@/src/marketplacesService/ports/drivens/ForMarketplacesRepo";

describe("MarketplacesCore - getDetailByPda", () => {
  const makeRepo = (): jest.Mocked<ForMarketplacesRepo> => ({
    findAll: jest.fn(),
    findDetailByPda: jest.fn(),
  });

  it("returns marketplace detail with counts", async () => {
    const repo = makeRepo();
    const expected: MarketplaceDetail = {
      marketplace: {
        id: "mkt-1",
        marketId: "1",
        pda: "11111111111111111111111111111111",
        name: "Design Services",
        committee: "11111111111111111111111111111111",
        disputeMode: "Hybrid",
        integratorPolicy: "Permissionless",
        clientRequiresKyc: false,
        minJuryFee: "0",
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as Marketplace,
      providersCount: 3,
      activeOffersCount: 7,
    };

    repo.findDetailByPda.mockResolvedValue(expected);
    const core = new MarketplacesCore(repo);

    const result = await core.getDetailByPda(
      "11111111111111111111111111111111",
    );
    expect(result).toEqual(expected);
  });

  it("throws NotFoundException when marketplace does not exist", async () => {
    const repo = makeRepo();
    repo.findDetailByPda.mockResolvedValue(null);
    const core = new MarketplacesCore(repo);

    await expect(
      core.getDetailByPda("11111111111111111111111111111111"),
    ).rejects.toThrow(NotFoundException);
  });
});
