import { Inject, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createSolanaRpc } from "@solana/kit";

@Injectable()
export class SolanaService {
  readonly rpcUrl: string;
  readonly rpc: ReturnType<typeof createSolanaRpc>;

  constructor(@Inject(ConfigService) configService: ConfigService) {
    this.rpcUrl = configService.get<string>(
      "SOLANA_RPC_URL",
      "https://api.devnet.solana.com",
    );
    this.rpc = createSolanaRpc(this.rpcUrl);
  }
}
