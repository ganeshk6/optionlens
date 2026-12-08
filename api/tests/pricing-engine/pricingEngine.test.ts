import { calculateStrategyMetrics } from "../../src/pricing-engine/pricingEngine.js";

describe("Complete Strategy Metrics", () => {
    const input = {
        spotPrice: 25000,
        snapshotAt: new Date("2026-12-01T10:00:00+05:30"),
        expiry: new Date("2026-12-31T00:00:00.000Z"),
        legs: [
            {
                optionType: "CALL" as const,
                side: "BUY" as const,
                strike: 25000,
                lots: 1,
                lotSize: 65,
                entryPrice: 650,
            },
        ],
    };

    it("should calculate complete strategy metrics", () => {
        const result = calculateStrategyMetrics(input);

        expect(result.timeToExpiry).toBeGreaterThan(0);
        expect(result.legs).toHaveLength(1);
        expect(result.payoffCurve.length).toBeGreaterThan(0);
        expect(result.theoreticalPnlCurve.length).toBeGreaterThan(0);
    });

    it("should calculate implied volatility for each leg", () => {
        const result = calculateStrategyMetrics(input);

        expect(result.legs[0]?.impliedVolatility).not.toBeNull();
        expect(result.legs[0]?.ivConverged).toBe(true);
    });

    it("should calculate net Greeks when IV is available", () => {
        const result = calculateStrategyMetrics(input);

        expect(result.netGreeks).not.toBeNull();
        expect(result.netGreeks?.delta).toBeGreaterThan(0);
    });

    it("should reject strategies with no legs", () => {
        expect(() =>
            calculateStrategyMetrics({
                ...input,
                legs: [],
            })
        ).toThrow("Strategy must contain between 1 and 4 legs");
    });
});