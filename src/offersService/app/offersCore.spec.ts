import { NotFoundException } from "@nestjs/common";

import { OffersCore } from "@/src/offersService/app/offersCore";
import type { ForOffersRepo } from "@/src/offersService/ports/drivens/ForOffersRepo";

describe("OffersCore - listActiveByMarketplace", () => {
  const makeRepo = (): jest.Mocked<ForOffersRepo> => ({
    findByPda: jest.fn(),
    findActiveByMarketplacePda: jest.fn(),
  });

  it("returns active offers when marketplace exists", async () => {
    const repo = makeRepo();
    repo.findActiveByMarketplacePda.mockResolvedValue({
      marketplaceExists: true,
      items: [],
      total: 0,
    });

    const core = new OffersCore(repo);
    const result = await core.listActiveByMarketplace(
      "11111111111111111111111111111111",
      10,
      0,
    );
    expect(result).toEqual([[], 0]);
  });

  it("throws NotFoundException when marketplace does not exist", async () => {
    const repo = makeRepo();
    repo.findActiveByMarketplacePda.mockResolvedValue({
      marketplaceExists: false,
      items: [],
      total: 0,
    });

    const core = new OffersCore(repo);
    await expect(
      core.listActiveByMarketplace("11111111111111111111111111111111", 10, 0),
    ).rejects.toThrow(NotFoundException);
  });
});
