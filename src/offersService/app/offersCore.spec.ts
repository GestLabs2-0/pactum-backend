import { NotFoundException } from "@nestjs/common";

import { OffersCore } from "@/src/offersService/app/offersCore";
import type { Offer } from "@/src/offersService/entities/offer.entity";
import type {
  ForOffersRepo,
  OfferDetail,
} from "@/src/offersService/ports/drivens/ForOffersRepo";

describe("OffersCore - getDetailByPda", () => {
  const makeRepo = (): jest.Mocked<ForOffersRepo> => ({
    findByPda: jest.fn(),
    findDetailByPda: jest.fn(),
  });

  it("returns offer detail with recent provider reviews", async () => {
    const repo = makeRepo();
    const expected: OfferDetail = {
      offer: {
        id: "offer-1",
        pda: "11111111111111111111111111111111",
        status: "Active",
      } as Offer,
      recentReviews: [],
    };
    repo.findDetailByPda.mockResolvedValue(expected);

    const core = new OffersCore(repo);
    const result = await core.getDetailByPda(
      "11111111111111111111111111111111",
    );
    expect(result).toEqual(expected);
  });

  it("throws NotFoundException when offer does not exist", async () => {
    const repo = makeRepo();
    repo.findDetailByPda.mockResolvedValue(null);

    const core = new OffersCore(repo);
    await expect(
      core.getDetailByPda("11111111111111111111111111111111"),
    ).rejects.toThrow(NotFoundException);
  });
});
