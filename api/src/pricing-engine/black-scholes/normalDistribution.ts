export const normalPDF = (x: number): number => {
    return Math.exp(-(x * x) / 2) / Math.sqrt(2 * Math.PI);
};

export const normalCDF = (x: number): number => {
    const absoluteX = Math.abs(x);

    const t = 1 / (1 + 0.2316419 * absoluteX);

    const coefficients = [
        0.319381530,
        -0.356563782,
        1.781477937,
        -1.821255978,
        1.330274429,
    ];

    const polynomial =
        coefficients[0]! * t +
        coefficients[1]! * Math.pow(t, 2) +
        coefficients[2]! * Math.pow(t, 3) +
        coefficients[3]! * Math.pow(t, 4) +
        coefficients[4]! * Math.pow(t, 5);

    const probability =
        1 - normalPDF(absoluteX) * polynomial;

    return x >= 0 ? probability : 1 - probability;
};