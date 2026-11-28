import { NotFoundException } from "@nestjs/common";

import { UsersCore } from "@/src/usersService/app/usersCore";
import type { User } from "@/src/usersService/entities/user.entity";
import type { ForUsersRepo } from "@/src/usersService/ports/drivens/ForUsersRepo";

describe("UsersCore - issueMockAttestation", () => {
  const makeRepo = (): jest.Mocked<ForUsersRepo> => ({
    findByPrivyDid: jest.fn(),
    issueAttestation: jest.fn(),
  });

  it("issues mock attestation for existing user", async () => {
    const repo = makeRepo();
    repo.issueAttestation.mockImplementation(
      async (_did, attestation) =>
        ({
          id: "user-uuid-1",
          privyDid: "did:privy:abc",
          walletAddress: "11111111111111111111111111111111",
          email: null,
          name: null,
          isVerified: true,
          attestation,
          userMainAcc: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        }) as User,
    );

    const core = new UsersCore(repo);
    const result = await core.issueMockAttestation("did:privy:abc");

    expect(result.isVerified).toBe(true);
    expect(result.attestation).toMatch(/^mock-attestation-/);
  });

  it("throws NotFoundException when user does not exist", async () => {
    const repo = makeRepo();
    repo.issueAttestation.mockResolvedValue(null);
    const core = new UsersCore(repo);

    await expect(
      core.issueMockAttestation("did:privy:missing"),
    ).rejects.toThrow(NotFoundException);
  });
});
