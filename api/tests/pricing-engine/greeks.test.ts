import { calculateGreeks } from "../../src/pricing-engine/greeks/greeks.js";

describe("Black-Scholes Greeks", () => {
    const input = {
        spotPrice: 25000,
        strikePrice: 25000,
        timeToExpiry: 30 / 365,
        riskFreeRate: 0.065,
        volatility: 0.20,
    };

    it("should calculate positive Delta for CALL", () => {
        const result = calculateGreeks({
            ...input,
            optionType: "CALL",
        });

        expect(result.delta).toBeGreaterThan(0);
        expect(result.delta).toBeLessThan(1);
    });

    it("should calculate negative Delta for PUT", () => {
        const result = calculateGreeks({
            ...input,
            optionType: "PUT",
        });

        expect(result.delta).toBeGreaterThan(-1);
        expect(result.delta).toBeLessThan(0);
    });

    it("should calculate positive Gamma for CALL and PUT", () => {
        const call = calculateGreeks({
            ...input,
            optionType: "CALL",
        });

        const put = calculateGreeks({
            ...input,
            optionType: "PUT",
        });

        expect(call.gamma).toBeGreaterThan(0);
        expect(put.gamma).toBeGreaterThan(0);
    });

    it("should reject invalid Greeks inputs", () => {
        expect(() =>
            calculateGreeks({
                ...input,
                spotPrice: NaN,
                optionType: "CALL",
            })
        ).toThrow("Invalid Greeks input values");
    });

        it("should calculate negative Theta for CALL and PUT", () => {
        const call = calculateGreeks({
            ...input,
            optionType: "CALL",
        });

        const put = calculateGreeks({
            ...input,
            optionType: "PUT",
        });

        expect(call.theta).toBeLessThan(0);
        expect(put.theta).toBeLessThan(0);
    });

    it("should calculate positive Vega for CALL and PUT", () => {
        const call = calculateGreeks({
            ...input,
            optionType: "CALL",
        });

        const put = calculateGreeks({
            ...input,
            optionType: "PUT",
        });

        expect(call.vega).toBeGreaterThan(0);
        expect(put.vega).toBeGreaterThan(0);
    });
});