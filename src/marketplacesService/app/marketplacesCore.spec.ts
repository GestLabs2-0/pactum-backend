import { NotFoundException } from "@nestjs/common";

import { MarketplacesCore } from "@/src/marketplacesService/app/marketplacesCore";
import type { Marketplace } from "@/src/marketplacesService/entities/marketplace.entity";
import type {
  ForMarketplacesRepo,
  MarketplaceDetail,
} from "@/src/marketplacesService/ports/drivens/ForMarketplacesRepo";

describe("MarketplacesCore", () => {
  const makeRepo = (): jest.Mocked<ForMarketplacesRepo> => ({
    findAll: jest.fn(),
    findPaginated: jest.fn(),
    findDetailByPda: jest.fn(),
    findMyRoles: jest.fn(),
  });

  const sampleMarketplace = {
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
  } as Marketplace;

  it("delegates paginated listing with filters to repo", async () => {
    const repo = makeRepo();
    repo.findPaginated.mockResolvedValue([[sampleMarketplace], 1]);

    const core = new MarketplacesCore(repo);
    const result = await core.listPaginated({
      activeOnly: true,
      limit: 10,
      offset: 0,
    });

    expect(result).toEqual([[sampleMarketplace], 1]);
    expect(repo.findPaginated).toHaveBeenCalledWith({
      activeOnly: true,
      limit: 10,
      offset: 0,
    });
  });

  it("returns marketplace detail with counts", async () => {
    const repo = makeRepo();
    const expected: MarketplaceDetail = {
      marketplace: sampleMarketplace,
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

  it("throws NotFoundException when marketplace does not exist on detail", async () => {
    const repo = makeRepo();
    repo.findDetailByPda.mockResolvedValue(null);
    const core = new MarketplacesCore(repo);

    await expect(
      core.getDetailByPda("11111111111111111111111111111111"),
    ).rejects.toThrow(NotFoundException);
  });

  it("returns client and provider roles when marketplace and user exist", async () => {
    const repo = makeRepo();
    repo.findMyRoles.mockResolvedValue({
      marketplaceExists: true,
      userExists: true,
      roles: { client: null, provider: null },
    });

    const core = new MarketplacesCore(repo);
    const result = await core.getMyRoles(
      "11111111111111111111111111111111",
      "did:privy:abc",
    );
    expect(result).toEqual({ client: null, provider: null });
  });

  it("throws NotFoundException when marketplace does not exist on roles", async () => {
    const repo = makeRepo();
    repo.findMyRoles.mockResolvedValue({
      marketplaceExists: false,
      userExists: true,
      roles: { client: null, provider: null },
    });

    const core = new MarketplacesCore(repo);
    await expect(
      core.getMyRoles("11111111111111111111111111111111", "did:privy:abc"),
    ).rejects.toThrow(NotFoundException);
  });

  it("throws NotFoundException when user does not exist on roles", async () => {
    const repo = makeRepo();
    repo.findMyRoles.mockResolvedValue({
      marketplaceExists: true,
      userExists: false,
      roles: { client: null, provider: null },
    });

    const core = new MarketplacesCore(repo);
    await expect(
      core.getMyRoles("11111111111111111111111111111111", "did:privy:missing"),
    ).rejects.toThrow(NotFoundException);
  });
});
