
"use client";

import {
    CartesianGrid,
    Line,
    LineChart,
    ReferenceLine,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";

import type { PayoffPoint } from "@/features/strategies/analysis.types";

interface PayoffChartProps {
    data: PayoffPoint[];
    spotPrice: number;
}

const formatCurrency = (value: number) =>
    `₹${value.toLocaleString("en-IN", {
        maximumFractionDigits: 2,
    })}`;

const PayoffChart = ({ data, spotPrice }: PayoffChartProps) => {
    return (
        <section className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 sm:p-5">
            <div className="mb-5">
                <h2 className="text-lg font-semibold text-white">
                    Expiry Payoff
                </h2>
                <p className="mt-1 text-sm text-zinc-400">
                    Profit and loss at different underlying prices on expiry.
                </p>
            </div>

            {data.length === 0 ? (
                <div className="flex h-72 items-center justify-center">
                    <p className="text-sm text-zinc-500">
                        No payoff data available.
                    </p>
                </div>
            ) : (
                <div className="h-72 w-full sm:h-96">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart
                            data={data}
                            margin={{
                                top: 10,
                                right: 12,
                                left: 12,
                                bottom: 10,
                            }}
                        >
                            <CartesianGrid
                                stroke="#27272a"
                                strokeDasharray="3 3"
                            />

                            <XAxis
                                dataKey="underlyingPrice"
                                type="number"
                                domain={["auto", "auto"]}
                                tick={{ fill: "#a1a1aa", fontSize: 11 }}
                                tickFormatter={(value) =>
                                    Number(value).toLocaleString("en-IN")
                                }
                                minTickGap={25}
                            />

                            <YAxis
                                tick={{ fill: "#a1a1aa", fontSize: 11 }}
                                tickFormatter={(value) =>
                                    formatCurrency(Number(value))
                                }
                                width={85}
                            />

                            <Tooltip
                                contentStyle={{
                                    backgroundColor: "#18181b",
                                    border: "1px solid #3f3f46",
                                    borderRadius: "8px",
                                    color: "#fafafa",
                                }}
                                labelStyle={{ color: "#a1a1aa" }}
                                formatter={(value) => [
                                    formatCurrency(Number(value)),
                                    "Profit / Loss",
                                ]}
                                labelFormatter={(label) =>
                                    `Underlying: ${formatCurrency(Number(label))}`
                                }
                            />

                            <ReferenceLine
                                y={0}
                                stroke="#71717a"
                                strokeDasharray="5 5"
                            />

                            <ReferenceLine
                                x={spotPrice}
                                stroke="#f59e0b"
                                strokeDasharray="5 5"
                                label={{
                                    value: "Spot Price",
                                    fill: "#f59e0b",
                                    position: "insideTopRight",
                                    fontSize: 11,
                                }}
                            />

                            <Line
                                type="monotone"
                                dataKey="profitLoss"
                                name="Profit / Loss"
                                stroke="#3b82f6"
                                strokeWidth={2.5}
                                dot={false}
                                activeDot={{
                                    r: 5,
                                    fill: "#3b82f6",
                                }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            )}

            <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs text-zinc-500">
                <span>Underlying Price (₹)</span>
                <span>Profit / Loss (₹)</span>
            </div>
        </section>
    );
};

export default PayoffChart;
