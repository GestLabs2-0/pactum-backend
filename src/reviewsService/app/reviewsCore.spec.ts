import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from "@nestjs/common";

import { ReviewsCore } from "@/src/reviewsService/app/reviewsCore";
import type { ProviderReview } from "@/src/reviewsService/entities/providerReview.entity";
import type { ForReviewsRepo } from "@/src/reviewsService/ports/drivens/ForReviewsRepo";

describe("ReviewsCore - submitAgreementReview", () => {
  const makeRepo = (): jest.Mocked<ForReviewsRepo> => ({
    findProviderReviews: jest.fn(),
    createAgreementReview: jest.fn(),
  });

  it("creates a review for an eligible participant", async () => {
    const repo = makeRepo();
    const expected = {
      id: "rev-1",
      rating: 5,
      comment: "Great delivery",
    } as ProviderReview;
    repo.createAgreementReview.mockResolvedValue({
      status: "ok",
      review: expected,
    });

    const core = new ReviewsCore(repo);
    const result = await core.submitAgreementReview(
      "11111111111111111111111111111111",
      "did:privy:client",
      { rating: 5, comment: "Great delivery" },
    );
    expect(result).toEqual(expected);
  });

  it("throws ConflictException if already reviewed", async () => {
    const repo = makeRepo();
    repo.createAgreementReview.mockResolvedValue({
      status: "already_reviewed",
    });

    const core = new ReviewsCore(repo);
    await expect(
      core.submitAgreementReview(
        "11111111111111111111111111111111",
        "did:privy:client",
        { rating: 5, comment: "Duplicate" },
      ),
    ).rejects.toThrow(ConflictException);
  });

  it("throws ForbiddenException if caller is not participant", async () => {
    const repo = makeRepo();
    repo.createAgreementReview.mockResolvedValue({ status: "forbidden" });

    const core = new ReviewsCore(repo);
    await expect(
      core.submitAgreementReview(
        "11111111111111111111111111111111",
        "did:privy:other",
        { rating: 4, comment: "Nope" },
      ),
    ).rejects.toThrow(ForbiddenException);
  });

  it("throws NotFoundException if agreement is missing", async () => {
    const repo = makeRepo();
    repo.createAgreementReview.mockResolvedValue({
      status: "agreement_not_found",
    });

    const core = new ReviewsCore(repo);
    await expect(
      core.submitAgreementReview(
        "11111111111111111111111111111111",
        "did:privy:client",
        { rating: 4, comment: "Missing" },
      ),
    ).rejects.toThrow(NotFoundException);
  });
});
