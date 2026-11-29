import { MarketplacesCore } from "@/src/marketplacesService/app/marketplacesCore";
import type { Marketplace } from "@/src/marketplacesService/entities/marketplace.entity";
import type { ForMarketplacesRepo } from "@/src/marketplacesService/ports/drivens/ForMarketplacesRepo";

describe("MarketplacesCore - listPaginated", () => {
  const makeRepo = (): jest.Mocked<ForMarketplacesRepo> => ({
    findAll: jest.fn(),
    findPaginated: jest.fn(),
  });

  it("delegates paginated listing with filters to repo", async () => {
    const repo = makeRepo();
    const items = [
      {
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
    ];
    repo.findPaginated.mockResolvedValue([items, 1]);

    const core = new MarketplacesCore(repo);
    const result = await core.listPaginated({
      activeOnly: true,
      limit: 10,
      offset: 0,
    });

    expect(result).toEqual([items, 1]);
    expect(repo.findPaginated).toHaveBeenCalledWith({
      activeOnly: true,
      limit: 10,
      offset: 0,
    });
  });
});
