import { calculateTimeToExpiry } from "./black-scholes/timeToExpiry.js";
import { calculateImpliedVolatility } from "./iv-solver/ivSolver.js";
import { calculatePortfolioGreeks } from "./greeks/portfolioGreeks.js";
import { analyzePayoff } from "./payoff/payoffAnalysis.js";
import { generateTheoreticalPnlCurve } from "./payoff/theoreticalPnl.js";
import { calculateGreeks } from "./greeks/greeks.js";

import type { PayoffLeg } from "./types/payoff.types.js";

interface PricingEngineInput {
    legs: PayoffLeg[];
    spotPrice: number;
    expiry: Date;
    snapshotAt: Date;
}

export const calculateStrategyMetrics = (
    input: PricingEngineInput
) => {
    const { legs, spotPrice, expiry, snapshotAt } = input;

    if (legs.length === 0 || legs.length > 4) {
        throw new Error("Strategy must contain between 1 and 4 legs");
    }

    const timeToExpiry = calculateTimeToExpiry(
        snapshotAt,
        expiry
    );

    const riskFreeRate = 0.065;

    const legsWithIV = legs.map((leg) => {
        const ivResult = calculateImpliedVolatility({
            spotPrice,
            strikePrice: leg.strike,
            timeToExpiry,
            riskFreeRate,
            marketPrice: leg.entryPrice,
            optionType: leg.optionType,
        });

        const impliedVolatility = ivResult.impliedVolatility;

        const greeks =
            impliedVolatility !== null
                ? calculateGreeks({
                    spotPrice,
                    strikePrice: leg.strike,
                    timeToExpiry,
                    riskFreeRate,
                    volatility: impliedVolatility,
                    optionType: leg.optionType,
                })
                : null;

        return {
            ...leg,
            impliedVolatility,
            volatility: impliedVolatility,
            ivConverged: ivResult.converged,

            delta: greeks?.delta ?? null,
            gamma: greeks?.gamma ?? null,
            theta: greeks?.theta ?? null,
            vega: greeks?.vega ?? null,
        };
    });

    const validGreeksLegs = legsWithIV.filter(
        (leg) => leg.volatility !== null
    );

    const portfolioGreeks =
        validGreeksLegs.length === legs.length
            ? calculatePortfolioGreeks(
                  validGreeksLegs.map((leg) => ({
                      ...leg,
                      volatility: leg.volatility!,
                  })),
                  spotPrice,
                  timeToExpiry,
                  riskFreeRate
              )
            : null;

    const payoff = analyzePayoff(legs, spotPrice);

    const theoreticalPnlCurve =
        validGreeksLegs.length === legs.length
            ? generateTheoreticalPnlCurve(
                  validGreeksLegs.map((leg) => ({
                      ...leg,
                      volatility: leg.volatility!,
                  })),
                  spotPrice,
                  timeToExpiry,
                  riskFreeRate
              )
            : [];

    return {
        timeToExpiry,
        riskFreeRate,
        legs: legsWithIV,
        netGreeks: portfolioGreeks,
        ...payoff,
        theoreticalPnlCurve,
    };
};