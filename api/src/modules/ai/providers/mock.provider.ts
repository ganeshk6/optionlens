
import type { ExplainService } from "../interfaces/explainService.interface.js";
import type { IStrategyResultSnapshot } from "../../strategies/strategyResult.model.js";

type StrategyName =
    | "Long Straddle"
    | "Long Strangle"
    | "Bull Call Spread"
    | "Bear Put Spread"
    | "Iron Condor"
    | "Unknown Strategy";

const identifyStrategy = (
    result: IStrategyResultSnapshot
): StrategyName => {
    const legs = result.legs;

    if (legs.length === 0) {
        return "Unknown Strategy";
    }

    const equalLots = legs.every(
        (leg) => leg.lots === legs[0]?.lots
    );

    if (!equalLots) return "Unknown Strategy";

    if (legs.length === 2) {
        const call = legs.find(
            (leg) => leg.optionType === "CALL"
        );

        const put = legs.find(
            (leg) => leg.optionType === "PUT"
        );

        // Long Straddle / Long Strangle
        if (
            call?.side === "BUY" &&
            put?.side === "BUY"
        ) {
            return call.strike === put.strike
                ? "Long Straddle"
                : "Long Strangle";
        }

        // Bull Call Spread
        const callLegs = legs.filter(
            (leg) => leg.optionType === "CALL"
        );

        if (callLegs.length === 2) {
            const buy = callLegs.find(
                (leg) => leg.side === "BUY"
            );

            const sell = callLegs.find(
                (leg) => leg.side === "SELL"
            );

            if (
                buy &&
                sell &&
                buy.strike < sell.strike
            ) {
                return "Bull Call Spread";
            }
        }

        // Bear Put Spread
        const putLegs = legs.filter(
            (leg) => leg.optionType === "PUT"
        );

        if (putLegs.length === 2) {
            const buy = putLegs.find(
                (leg) => leg.side === "BUY"
            );

            const sell = putLegs.find(
                (leg) => leg.side === "SELL"
            );

            if (
                buy &&
                sell &&
                buy.strike > sell.strike
            ) {
                return "Bear Put Spread";
            }
        }
    }

    // Iron Condor
    if (legs.length === 4) {
        const putLegs = legs.filter(
            (leg) => leg.optionType === "PUT"
        );

        const callLegs = legs.filter(
            (leg) => leg.optionType === "CALL"
        );

        const longPut = putLegs.find(
            (leg) => leg.side === "BUY"
        );

        const shortPut = putLegs.find(
            (leg) => leg.side === "SELL"
        );

        const shortCall = callLegs.find(
            (leg) => leg.side === "SELL"
        );

        const longCall = callLegs.find(
            (leg) => leg.side === "BUY"
        );

        if (
            putLegs.length === 2 &&
            callLegs.length === 2 &&
            longPut &&
            shortPut &&
            shortCall &&
            longCall &&
            longPut.strike < shortPut.strike &&
            shortPut.strike < shortCall.strike &&
            shortCall.strike < longCall.strike
        ) {
            return "Iron Condor";
        }
    }

    return "Unknown Strategy";
};

const getStrategyThesis = (
    strategy: StrategyName
): string => {
    const explanations: Record<StrategyName, string> = {
        "Long Straddle":
            "The trader has bought both a CALL and a PUT at the same strike. This position is designed to benefit from a sufficiently large move in the underlying price in either direction. If the price stays near the strike, time decay can reduce the value of both options.",

        "Long Strangle":
            "The trader has bought a PUT at a lower strike and a CALL at a higher strike. This position is designed to benefit from a sufficiently large move in either direction. The underlying price needs to move far enough for the position to overcome the premiums paid.",

        "Bull Call Spread":
            "The trader has bought a CALL at a lower strike and sold a CALL at a higher strike. This is a bullish position: it benefits from an upward move, with the sold CALL limiting the upside potential.",

        "Bear Put Spread":
            "The trader has bought a PUT at a higher strike and sold a PUT at a lower strike. This is a bearish position: it benefits from a downward move, with the sold PUT limiting the downside profit potential.",

        "Iron Condor":
            "The trader has sold an inner PUT and an inner CALL, while buying protective options at lower and higher outer strikes. The position generally benefits when the underlying price stays within the two short strikes, subject to the supplied payoff and expiry values.",

        "Unknown Strategy":
            "The supplied combination does not match one of the strategy patterns this mock provider recognizes. Its outcome depends on the combination of option types, BUY and SELL positions, strikes, and expiry.",
    };

    return explanations[strategy];
};

class MockExplainProvider implements ExplainService {
    async explain(
        result: IStrategyResultSnapshot
    ): Promise<string> {
        const strategyName = identifyStrategy(result);

        const legs = result.legs
            .map((leg) => {
                const action =
                    leg.side === "BUY" ? "Buy" : "Sell";

                return `${action} ${leg.lots} lot(s) of ${leg.optionType} at strike ${leg.strike}, with an entry price of ${leg.entryPrice}.`;
            })
            .join("\n");

        const maxProfit =
            result.maxProfit === "Unlimited"
                ? "Unlimited"
                : `₹${result.maxProfit}`;

        const maxLoss =
            result.maxLoss === "Unlimited"
                ? "Unlimited"
                : `₹${result.maxLoss}`;

        const theta = result.netGreeks?.theta ?? null;
        const vega = result.netGreeks?.vega ?? null;

        return `
## Strategy Overview

This is a **${strategyName}** options strategy on ${result.underlying}.

The underlying spot price in this saved analysis is ₹${result.spotPrice}.

### Strategy Legs

${legs}

### What Is the Trader Betting On?

${getStrategyThesis(strategyName)}

### Maximum Profit and Maximum Loss

- Maximum Profit: ${maxProfit}
- Maximum Loss: ${maxLoss}

### Break-even Points

${
    result.breakevens.length > 0
        ? result.breakevens.map((price) => `₹${price}`).join(", ")
        : "Break-even points are unavailable in this analysis."
}

### Impact of Time Decay

${
    theta !== null
        ? `The supplied net portfolio Theta is ${theta}. A negative value indicates that, all else equal, the theoretical value of the overall position decreases as time passes. A positive value indicates that it increases. The numerical value is not interpreted as a daily currency amount because its unit is not specified.`
        : "Portfolio Theta is unavailable, so the overall time-decay impact cannot be determined from this analysis."
}

### Impact of Volatility

${
    vega !== null
        ? `The supplied net portfolio Vega is ${vega}. A positive value indicates that, all else equal, an increase in implied volatility increases the theoretical value of the overall position. A negative value indicates that it decreases. The numerical value is not interpreted as a currency amount or percentage because its unit is not specified.`
        : "Portfolio Vega is unavailable, so the overall volatility impact cannot be determined from this analysis."
}

### Important Limitations

This explanation uses the saved analysis values. Individual option Greeks are not substituted for portfolio-level Greeks. The actual outcome depends on the underlying price and expiry. No profit is guaranteed.

This is educational information, not investment advice.
        `.trim();
    }
}

export const mockExplainProvider = new MockExplainProvider();
