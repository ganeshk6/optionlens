import { calculatePortfolioGreeks } from "../../src/pricing-engine/greeks/portfolioGreeks.js";

describe("Portfolio Greeks", () => {
    const commonLeg = {
        optionType: "CALL" as const,
        strike: 25000,
        lots: 1,
        lotSize: 65,
        entryPrice: 125,
        volatility: 0.20,
    };

    it("should calculate positive Greeks for a BUY CALL", () => {
        const result = calculatePortfolioGreeks(
            [{ ...commonLeg, side: "BUY" }],
            25000,
            30 / 365
        );

        expect(result.delta).toBeGreaterThan(0);
        expect(result.gamma).toBeGreaterThan(0);
        expect(result.vega).toBeGreaterThan(0);
    });

    it("should calculate negative Greeks for a SELL CALL", () => {
        const result = calculatePortfolioGreeks(
            [{ ...commonLeg, side: "SELL" }],
            25000,
            30 / 365
        );

        expect(result.delta).toBeLessThan(0);
        expect(result.gamma).toBeLessThan(0);
        expect(result.vega).toBeLessThan(0);
    });

    it("should reject an empty portfolio", () => {
        expect(() =>
            calculatePortfolioGreeks([], 25000, 30 / 365)
        ).toThrow("At least one strategy leg is required");
    });
});