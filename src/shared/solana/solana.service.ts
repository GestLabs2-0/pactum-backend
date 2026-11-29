import { Inject, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createSolanaRpc, createSolanaRpcSubscriptions } from "@solana/kit";

function deriveWsUrl(rpcUrl: string): string {
  if (rpcUrl.startsWith("https://")) {
    return `wss://${rpcUrl.slice("https://".length)}`;
  }
  if (rpcUrl.startsWith("http://")) {
    return `ws://${rpcUrl.slice("http://".length)}`;
  }
  return rpcUrl;
}

@Injectable()
export class SolanaService {
  readonly rpcUrl: string;
  readonly wsUrl: string;
  readonly rpc: ReturnType<typeof createSolanaRpc>;
  readonly rpcSubscriptions: ReturnType<typeof createSolanaRpcSubscriptions>;

  constructor(@Inject(ConfigService) configService: ConfigService) {
    this.rpcUrl = configService.get<string>(
      "SOLANA_RPC_URL",
      "https://api.devnet.solana.com",
    );
    const configuredWsUrl = configService.get<string>("SOLANA_WS_URL");
    this.wsUrl = configuredWsUrl?.trim()
      ? configuredWsUrl.trim()
      : deriveWsUrl(this.rpcUrl);

    this.rpc = createSolanaRpc(this.rpcUrl);
    this.rpcSubscriptions = createSolanaRpcSubscriptions(this.wsUrl);
  }
}
