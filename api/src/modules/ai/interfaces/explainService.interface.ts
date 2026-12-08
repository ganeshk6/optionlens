
import type { IStrategyResultSnapshot } from "../../strategies/strategyResult.model.js";

export interface ExplainService {
    explain(
        result: IStrategyResultSnapshot
    ): Promise<string>;
}
