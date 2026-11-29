import { ForbiddenException, NotFoundException } from "@nestjs/common";

import { AgreementsCore } from "@/src/agreementsService/app/agreementsCore";
import type { Agreement } from "@/src/agreementsService/entities/agreement.entity";
import type { ForAgreementsRepo } from "@/src/agreementsService/ports/drivens/ForAgreementsRepo";

describe("AgreementsCore", () => {
  const makeRepo = (): jest.Mocked<ForAgreementsRepo> => ({
    findByPda: jest.fn(),
    findByUserRole: jest.fn(),
    findDetailByPdaForUser: jest.fn(),
    saveDeliverable: jest.fn(),
  });

  it("returns paginated agreements for existing user", async () => {
    const repo = makeRepo();
    repo.findByUserRole.mockResolvedValue({
      userExists: true,
      items: [],
      total: 0,
    });

    const core = new AgreementsCore(repo);
    const result = await core.listByUserRole("did:privy:abc", "client", 10, 0);

    expect(result).toEqual([[], 0]);
  });

  it("throws NotFoundException when user does not exist on list", async () => {
    const repo = makeRepo();
    repo.findByUserRole.mockResolvedValue({
      userExists: false,
      items: [],
      total: 0,
    });

    const core = new AgreementsCore(repo);
    await expect(
      core.listByUserRole("did:privy:missing", "provider", 10, 0),
    ).rejects.toThrow(NotFoundException);
  });

  it("returns agreement detail for participant", async () => {
    const repo = makeRepo();
    const agreement = {
      kind: "fixed" as const,
      id: "agr-1",
      pda: "11111111111111111111111111111111",
    } as { kind: "fixed" } & Agreement;

    repo.findDetailByPdaForUser.mockResolvedValue({
      userExists: true,
      isParticipant: true,
      agreement,
    });

    const core = new AgreementsCore(repo);
    const result = await core.getDetailByPda(
      "11111111111111111111111111111111",
      "did:privy:abc",
    );
    expect(result).toEqual(agreement);
  });

  it("throws ForbiddenException when user is not participant", async () => {
    const repo = makeRepo();
    repo.findDetailByPdaForUser.mockResolvedValue({
      userExists: true,
      isParticipant: false,
      agreement: { kind: "fixed" } as { kind: "fixed" } & Agreement,
    });

    const core = new AgreementsCore(repo);
    await expect(
      core.getDetailByPda(
        "11111111111111111111111111111111",
        "did:privy:other",
      ),
    ).rejects.toThrow(ForbiddenException);
  });

  it("throws NotFoundException when agreement does not exist on detail", async () => {
    const repo = makeRepo();
    repo.findDetailByPdaForUser.mockResolvedValue({
      userExists: true,
      isParticipant: false,
      agreement: null,
    });

    const core = new AgreementsCore(repo);
    await expect(
      core.getDetailByPda("11111111111111111111111111111111", "did:privy:abc"),
    ).rejects.toThrow(NotFoundException);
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

  it("throws NotFoundException when agreement does not exist on deliverable", async () => {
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
