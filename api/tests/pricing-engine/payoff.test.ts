import {
    calculatePayoffExtremes,
    calculateBreakevens,
} from "../../src/pricing-engine/payoff/payoffAnalysis.js";

import type { PayoffLeg } from "../../src/pricing-engine/types/payoff.types.js";
import { calculateBlackScholes } from "../../src/pricing-engine/black-scholes/blackScholes.js";
import { calculateImpliedVolatility } from "../../src/pricing-engine/iv-solver/ivSolver.js";
import { calculateExpiryPayoff } from "../../src/pricing-engine/payoff/expiryPayoff.js";

describe("Iron Condor Payoff", () => {
    const legs: PayoffLeg[] = [
        {
            optionType: "PUT",
            side: "BUY",
            strike: 24500,
            lots: 1,
            lotSize: 65,
            entryPrice: 40,
        },
        {
            optionType: "PUT",
            side: "SELL",
            strike: 24700,
            lots: 1,
            lotSize: 65,
            entryPrice: 80,
        },
        {
            optionType: "CALL",
            side: "SELL",
            strike: 25300,
            lots: 1,
            lotSize: 65,
            entryPrice: 90,
        },
        {
            optionType: "CALL",
            side: "BUY",
            strike: 25500,
            lots: 1,
            lotSize: 65,
            entryPrice: 35,
        },
    ];

    it("should calculate maximum profit correctly", () => {
        const { maxProfit } = calculatePayoffExtremes(legs);

        expect(maxProfit).toBe(6175);
    });

    it("should calculate maximum loss correctly", () => {
        const { maxLoss } = calculatePayoffExtremes(legs);

        expect(maxLoss).toBe(6825);
    });

    it("should calculate both breakeven points correctly", () => {
        const breakevens = calculateBreakevens(legs);

        expect(breakevens).toEqual([24605, 25395]);
    });
});

describe("Short Straddle Payoff", () => {
    const legs: PayoffLeg[] = [
        {
            optionType: "CALL",
            side: "SELL",
            strike: 25000,
            lots: 1,
            lotSize: 65,
            entryPrice: 125,
        },
        {
            optionType: "PUT",
            side: "SELL",
            strike: 25000,
            lots: 1,
            lotSize: 65,
            entryPrice: 110,
        },
    ];

    it("should calculate maximum profit correctly", () => {
        const { maxProfit } = calculatePayoffExtremes(legs);

        expect(maxProfit).toBe(15275);
    });

    it("should identify unlimited maximum loss", () => {
        const { maxLoss } = calculatePayoffExtremes(legs);

        expect(maxLoss).toBe("Unlimited");
    });

    it("should calculate breakeven points correctly", () => {
        const breakevens = calculateBreakevens(legs);

        expect(breakevens).toEqual([24765, 25235]);
    });
});

describe("Implied Volatility Solver", () => {
    it("should recover known volatility from Black-Scholes market price", () => {
        const originalVolatility = 0.20;

        const pricingInput = {
            spotPrice: 25000,
            strikePrice: 25000,
            timeToExpiry: 30 / 365,
            riskFreeRate: 0.065,
            volatility: originalVolatility,
            optionType: "CALL" as const,
        };

        const { theoreticalPrice } =
            calculateBlackScholes(pricingInput);

        const result = calculateImpliedVolatility({
            spotPrice: pricingInput.spotPrice,
            strikePrice: pricingInput.strikePrice,
            timeToExpiry: pricingInput.timeToExpiry,
            riskFreeRate: pricingInput.riskFreeRate,
            marketPrice: theoreticalPrice,
            optionType: pricingInput.optionType,
        });

        expect(result.converged).toBe(true);

        expect(result.impliedVolatility).not.toBeNull();

        expect(result.impliedVolatility).toBeCloseTo(
            originalVolatility,
            5
        );
    });
});

describe("Put-Call Parity", () => {
    it("should satisfy the put-call parity relationship", () => {
        const commonInput = {
            spotPrice: 25000,
            strikePrice: 25000,
            timeToExpiry: 30 / 365,
            riskFreeRate: 0.065,
            volatility: 0.20,
        };

        const callResult = calculateBlackScholes({
            ...commonInput,
            optionType: "CALL",
        });

        const putResult = calculateBlackScholes({
            ...commonInput,
            optionType: "PUT",
        });

        const leftSide =
            callResult.theoreticalPrice +
            commonInput.strikePrice *
                Math.exp(
                    -commonInput.riskFreeRate *
                    commonInput.timeToExpiry
                );

        const rightSide =
            putResult.theoreticalPrice +
            commonInput.spotPrice;

        expect(leftSide).toBeCloseTo(rightSide, 8);
    });
});

describe("Pricing Engine Edge Cases", () => {
    it("should reject invalid Black-Scholes inputs", () => {
        expect(() =>
            calculateBlackScholes({
                spotPrice: -25000,
                strikePrice: 25000,
                timeToExpiry: 30 / 365,
                riskFreeRate: 0.065,
                volatility: 0.20,
                optionType: "CALL",
            })
        ).toThrow("Invalid Black-Scholes input values");
    });

    it("should return null IV for invalid market price", () => {
        const result = calculateImpliedVolatility({
            spotPrice: 25000,
            strikePrice: 25000,
            timeToExpiry: 30 / 365,
            riskFreeRate: 0.065,
            marketPrice: -100,
            optionType: "CALL",
        });

        expect(result.impliedVolatility).toBeNull();
        expect(result.converged).toBe(false);
    });

    it("should reject invalid underlying price in expiry payoff", () => {
        expect(() =>
            calculateExpiryPayoff([], -100)
        ).toThrow("Invalid underlying price");
    });
});