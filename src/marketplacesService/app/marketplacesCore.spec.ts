import { NotFoundException } from "@nestjs/common";

import { MarketplacesCore } from "@/src/marketplacesService/app/marketplacesCore";
import type { ForMarketplacesRepo } from "@/src/marketplacesService/ports/drivens/ForMarketplacesRepo";

describe("MarketplacesCore - getMyRoles", () => {
  const makeRepo = (): jest.Mocked<ForMarketplacesRepo> => ({
    findAll: jest.fn(),
    findMyRoles: jest.fn(),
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

  it("throws NotFoundException when marketplace does not exist", async () => {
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

  it("throws NotFoundException when user does not exist", async () => {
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
