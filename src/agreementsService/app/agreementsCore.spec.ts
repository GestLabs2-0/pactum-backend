import { ForbiddenException, NotFoundException } from "@nestjs/common";

import { AgreementsCore } from "@/src/agreementsService/app/agreementsCore";
import type { Agreement } from "@/src/agreementsService/entities/agreement.entity";
import type { ForAgreementsRepo } from "@/src/agreementsService/ports/drivens/ForAgreementsRepo";

describe("AgreementsCore - submitDeliverable", () => {
  const makeRepo = (): jest.Mocked<ForAgreementsRepo> => ({
    findByPda: jest.fn(),
    saveDeliverable: jest.fn(),
  });

  it("computes sha256 deliverableHash and persists deliverableNote", async () => {
    const repo = makeRepo();
    repo.saveDeliverable.mockResolvedValue({
      status: "ok",
      agreement: { id: "agr-1" } as Agreement,
    });

    const core = new AgreementsCore(repo);
    const result = await core.submitDeliverable(
      "11111111111111111111111111111111",
      "did:privy:provider",
      {
        summary: "Delivered repository and audit report",
        url: "https://example.com/report",
      },
    );

    expect(result.deliverableHash).toMatch(/^[a-f0-9]{64}$/);
    expect(result.deliverableNote).toEqual({
      summary: "Delivered repository and audit report",
      url: "https://example.com/report",
    });
  });

  it("throws ForbiddenException when caller is not the provider", async () => {
    const repo = makeRepo();
    repo.saveDeliverable.mockResolvedValue({ status: "forbidden" });

    const core = new AgreementsCore(repo);
    await expect(
      core.submitDeliverable(
        "11111111111111111111111111111111",
        "did:privy:client",
        { summary: "Not provider" },
      ),
    ).rejects.toThrow(ForbiddenException);
  });

  it("throws NotFoundException when agreement does not exist", async () => {
    const repo = makeRepo();
    repo.saveDeliverable.mockResolvedValue({ status: "agreement_not_found" });

    const core = new AgreementsCore(repo);
    await expect(
      core.submitDeliverable(
        "11111111111111111111111111111111",
        "did:privy:provider",
        { summary: "Missing" },
      ),
    ).rejects.toThrow(NotFoundException);
  });
});
