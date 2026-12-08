export const strategyPresets = [
    {
        id: "long-straddle",
        name: "Long Straddle",
        description: "Buy a CALL and PUT at the same strike.",
        legs: [
            {
                optionType: "CALL",
                side: "BUY",
                strikeOffset: 0,
                lots: 1,
            },
            {
                optionType: "PUT",
                side: "BUY",
                strikeOffset: 0,
                lots: 1,
            },
        ],
    },
    {
        id: "bull-call-spread",
        name: "Bull Call Spread",
        description: "Buy a lower strike CALL and sell a higher strike CALL.",
        legs: [
            {
                optionType: "CALL",
                side: "BUY",
                strikeOffset: 0,
                lots: 1,
            },
            {
                optionType: "CALL",
                side: "SELL",
                strikeOffset: 1,
                lots: 1,
            },
        ],
    },
    {
        id: "iron-condor",
        name: "Iron Condor",
        description: "Sell an inner PUT and CALL, and buy protective outer wings.",
        legs: [
            {
                optionType: "PUT",
                side: "BUY",
                strikeOffset: -2,
                lots: 1,
            },
            {
                optionType: "PUT",
                side: "SELL",
                strikeOffset: -1,
                lots: 1,
            },
            {
                optionType: "CALL",
                side: "SELL",
                strikeOffset: 1,
                lots: 1,
            },
            {
                optionType: "CALL",
                side: "BUY",
                strikeOffset: 2,
                lots: 1,
            },
        ],
    },
] as const;