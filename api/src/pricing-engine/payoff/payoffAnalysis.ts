import type { PayoffLeg } from "../types/payoff.types.js";
import { calculateExpiryPayoff } from "./expiryPayoff.js";

import type { PayoffResult } from "../types/payoff.types.js";
import { generatePayoffCurve } from "./payoffCurve.js";

interface PayoffExtremes {
    maxProfit: number | "Unlimited";
    maxLoss: number | "Unlimited";
}

export const calculatePayoffExtremes = (
    legs: PayoffLeg[]
): PayoffExtremes => {
    if (legs.length === 0) {
        throw new Error("At least one payoff leg is required");
    }

    // Collect all unique strike prices.
    const strikes = [
        ...new Set(legs.map((leg) => leg.strike)),
    ].sort((a, b) => a - b);

    // Evaluate P&L at zero and every strike.
    const prices = [0, ...strikes];

    const pnlValues = prices.map((price) =>
        calculateExpiryPayoff(legs, price)
    );

    const finiteMaxProfit = Math.max(...pnlValues);
    const finiteMaxLoss = Math.min(...pnlValues);

    // Calculate the P&L slope beyond the highest strike.
    const tailSlope = legs.reduce((total, leg) => {
        if (leg.optionType !== "CALL") {
            return total;
        }

        const quantity = leg.lots * leg.lotSize;
        const direction = leg.side === "BUY" ? 1 : -1;

        return total + direction * quantity;
    }, 0);

    const maxProfit: number | "Unlimited" =
        tailSlope > 0
            ? "Unlimited"
            : Math.max(0, finiteMaxProfit);

    const maxLoss: number | "Unlimited" =
        tailSlope < 0
            ? "Unlimited"
            : Math.max(0, -finiteMaxLoss);

    return {
        maxProfit,
        maxLoss,
    };
};

export const calculateBreakevens = (
    legs: PayoffLeg[]
): number[] => {
    if (legs.length === 0) {
        throw new Error("At least one payoff leg is required");
    }

    const strikes = [
        ...new Set(legs.map((leg) => leg.strike)),
    ].sort((a, b) => a - b);

    const points = [0, ...strikes];

    const breakevens: number[] = [];
    const epsilon = 1e-7;

    const addBreakeven = (price: number) => {
        if (
            !breakevens.some(
                (existing) => Math.abs(existing - price) < epsilon
            )
        ) {
            breakevens.push(price);
        }
    };

    const pnlValues = points.map((price) =>
        calculateExpiryPayoff(legs, price)
    );

    // Check every strike interval.
    for (let i = 0; i < points.length; i++) {
        const leftPrice = points[i]!;
        const leftPnL = pnlValues[i]!;

        if (Math.abs(leftPnL) < epsilon) {
            addBreakeven(leftPrice);
        }

        if (i === points.length - 1) continue;

        const rightPrice = points[i + 1]!;
        const rightPnL = pnlValues[i + 1]!;

        // A linear interval crosses zero when signs differ.
        if (
            (leftPnL < 0 && rightPnL > 0) ||
            (leftPnL > 0 && rightPnL < 0)
        ) {
            const breakeven =
                leftPrice -
                (leftPnL * (rightPrice - leftPrice)) /
                    (rightPnL - leftPnL);

            addBreakeven(breakeven);
        }
    }

    // Check the interval beyond the highest strike.
    const highestStrike = strikes[strikes.length - 1]!;
    const lastPnL = pnlValues[pnlValues.length - 1]!;

    const tailSlope = legs.reduce((total, leg) => {
        if (leg.optionType !== "CALL") return total;

        const quantity = leg.lots * leg.lotSize;
        const direction = leg.side === "BUY" ? 1 : -1;

        return total + direction * quantity;
    }, 0);

    if (Math.abs(tailSlope) > epsilon) {
        const tailBreakeven =
            highestStrike - lastPnL / tailSlope;

        if (tailBreakeven > highestStrike + epsilon) {
            addBreakeven(tailBreakeven);
        }
    }

    return breakevens.sort((a, b) => a - b);
};

export const analyzePayoff = (
    legs: PayoffLeg[],
    spotPrice: number
): PayoffResult => {
    const { maxProfit, maxLoss } = calculatePayoffExtremes(legs);

    const breakevens = calculateBreakevens(legs);

    const payoffCurve = generatePayoffCurve(legs, spotPrice);

    return {
        maxProfit,
        maxLoss,
        breakevens,
        payoffCurve,
    };
};