import {
  Contract,
  SorobanRpc,
  TransactionBuilder,
  Networks,
  BASE_FEE,
  nativeToScVal,
  Address,
  scValToNative,
} from '@stellar/stellar-sdk';

interface ReputationContractConfig {
  contractId: string;
  rpcUrl: string;
  networkPassphrase?: string;
}

/**
 * Direct Soroban contract client for the ReputationCore contract.
 * Useful for on-chain reads or when you want to bypass the API layer.
 */
export class ReputationContract {
  private contract: Contract;
  private server: SorobanRpc.Server;
  private networkPassphrase: string;

  constructor(config: ReputationContractConfig) {
    this.contract = new Contract(config.contractId);
    this.server = new SorobanRpc.Server(config.rpcUrl);
    this.networkPassphrase = config.networkPassphrase ?? Networks.TESTNET;
  }

  /**
   * Simulate a get_score call to read reputation data directly from the contract.
   */
  async getScore(userAddress: string): Promise<Record<string, number> | null> {
    const account = await this.server.getAccount(userAddress);

    const tx = new TransactionBuilder(account, {
      fee: BASE_FEE,
      networkPassphrase: this.networkPassphrase,
    })
      .addOperation(
        this.contract.call(
          'get_score',
          new Address(userAddress).toScVal()
        )
      )
      .setTimeout(30)
      .build();

    const sim = await this.server.simulateTransaction(tx);
    if (SorobanRpc.Api.isSimulationError(sim)) {
      console.error('Simulation error:', sim.error);
      return null;
    }

    const result = (sim as SorobanRpc.Api.SimulateTransactionSuccessResponse).result;
    if (!result) return null;

    return scValToNative(result.retval) as Record<string, number>;
  }
}
