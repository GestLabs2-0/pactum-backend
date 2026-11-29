import { NotFoundException } from "@nestjs/common";

import { OffersCore } from "@/src/offersService/app/offersCore";
import type { Offer } from "@/src/offersService/entities/offer.entity";
import type {
  ForOffersRepo,
  OfferDetail,
} from "@/src/offersService/ports/drivens/ForOffersRepo";

describe("OffersCore", () => {
  const makeRepo = (): jest.Mocked<ForOffersRepo> => ({
    findByPda: jest.fn(),
    createDraft: jest.fn(),
    findActiveByMarketplacePda: jest.fn(),
    findDetailByPda: jest.fn(),
  });

  const validInput = {
    marketplacePda: "11111111111111111111111111111111",
    basePrice: "1000000",
    approvalWindowSecs: 86400,
    metadata: {
      title: "Smart Contract Audit",
      summary: "Full security review",
      category: "security",
      deliverables: ["Report PDF"],
      tags: ["solana", "audit"],
    },
  };

  it("creates an offer draft and returns draftId, metadata, and status", async () => {
    const repo = makeRepo();
    repo.createDraft.mockResolvedValue({
      status: "ok",
      offer: {
        id: "offer-uuid-1",
        metadata: validInput.metadata,
        status: "Draft",
      } as Offer,
    });

    const core = new OffersCore(repo);
    const result = await core.createDraft("did:privy:abc", validInput);

    expect(result).toEqual({
      draftId: "offer-uuid-1",
      metadata: validInput.metadata,
      status: "Draft",
    });
  });

  it("throws NotFoundException when provider profile does not exist", async () => {
    const repo = makeRepo();
    repo.createDraft.mockResolvedValue({ status: "provider_not_found" });

    const core = new OffersCore(repo);
    await expect(core.createDraft("did:privy:abc", validInput)).rejects.toThrow(
      NotFoundException,
    );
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

  it("throws NotFoundException when offer does not exist on detail", async () => {
    const repo = makeRepo();
    repo.findDetailByPda.mockResolvedValue(null);

    const core = new OffersCore(repo);
    await expect(
      core.getDetailByPda("11111111111111111111111111111111"),
    ).rejects.toThrow(NotFoundException);
  });
});
