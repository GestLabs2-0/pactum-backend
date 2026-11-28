import { NotFoundException } from "@nestjs/common";

import { AgreementsCore } from "@/src/agreementsService/app/agreementsCore";
import type { ForAgreementsRepo } from "@/src/agreementsService/ports/drivens/ForAgreementsRepo";

describe("AgreementsCore - listByUserRole", () => {
  const makeRepo = (): jest.Mocked<ForAgreementsRepo> => ({
    findByPda: jest.fn(),
    findByUserRole: jest.fn(),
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

  it("throws NotFoundException when user does not exist", async () => {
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
});
