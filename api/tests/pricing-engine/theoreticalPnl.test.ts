import { generateTheoreticalPnlCurve } from "../../src/pricing-engine/payoff/theoreticalPnl.js";

describe("Theoretical P&L Curve", () => {
    const legs = [
        {
            optionType: "CALL" as const,
            side: "BUY" as const,
            strike: 25000,
            lots: 1,
            lotSize: 65,
            entryPrice: 125,
            volatility: 0.20,
        },
    ];

    it("should generate theoretical P&L points", () => {
        const result = generateTheoreticalPnlCurve(
            legs,
            25000,
            30 / 365
        );

        expect(result.length).toBeGreaterThan(0);

        result.forEach((point) => {
            expect(Number.isFinite(point.underlyingPrice)).toBe(true);
            expect(Number.isFinite(point.profitLoss)).toBe(true);
        });
    });

    it("should include the current spot price in the curve", () => {
        const result = generateTheoreticalPnlCurve(
            legs,
            25000,
            30 / 365
        );

        expect(
            result.some((point) => point.underlyingPrice === 25000)
        ).toBe(true);
    });
});