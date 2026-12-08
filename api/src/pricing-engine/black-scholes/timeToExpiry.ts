const IST_OFFSET = "+05:30";

export const calculateTimeToExpiry = (
    snapshotAt: Date,
    expiry: Date
): number => {
    if (
        Number.isNaN(snapshotAt.getTime()) ||
        Number.isNaN(expiry.getTime())
    ) {
        throw new Error("Invalid snapshot or expiry date");
    }

    // Extract expiry calendar date.
    const expiryDate = expiry.toISOString().slice(0, 10);

    // Options expire at 3:30 PM IST.
    const expiryTimestamp = new Date(
        `${expiryDate}T15:30:00${IST_OFFSET}`
    );

    const remainingMilliseconds =
        expiryTimestamp.getTime() - snapshotAt.getTime();

    if (remainingMilliseconds <= 0) {
        throw new Error("Option chain snapshot is at or after expiry");
    }

    const secondsPerYear = 365 * 24 * 60 * 60;

    const remainingSeconds = remainingMilliseconds / 1000;

    return remainingSeconds / secondsPerYear;
};