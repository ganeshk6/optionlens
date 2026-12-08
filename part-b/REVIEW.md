### BUG 1 - Incorrect Initial Average Price

Location: buildPositions(), opening or adding to a position condition.
    pos.avgPrice = (pos.avgPrice + f.price) / 2;

Why it is wrong:
    - When a new postion is opened, its avarage price should be equal to the fill price. Initially, pos.avgPrice is zero, so the code calculate half of the actual entry price.

    For example- if a trader buys one lot at 100 rupees, the code calculates an avarage price of 50 rupees instead of 100 rupees.

What the trader sees:
    - If the option LTP falls to 90, the actual unrealised P&L is -750 rupees, but the application calculate + 3000 rupees.

Correct logic:
    if (pos.qty === 0) {
        pos.avgPrice = f.price;
        pos.qty = signed;
    }

Severity: Critical

### Bug 2 – Incorrect Quantity - Weighted Average Price

Location: buildPositions(), opening or adding to a position condition.

pos.avgPrice = (pos.avgPrice + f.price) / 2;

Why it is wrong:
    -When adding to an existing position, the average entry price must be weighted by the quantities of the existing and newly added positions.

    -The supplied code calculates a simple arithmetic average without considering the number of contracts in each fill.

For example:

- Buy 1 lot (75 units) at 100 ruppes.
- Buy 2 lots (150 units) at 130 ruppes.
- Correct weighted average price = 120 ruppes.

The code does not calculate this weighted average.

What the trader sees:
    -The displayed average entry price becomes incorrect, which causes unrealised P&L and subsequent realised P&L calculations to be inaccurate.

Severity: Critical.

### Bug 3 – Incorrect Realised P&L for Short Positions

Location: buildPositions(), inside the reducing a position condition.

pos.realised += (f.price - pos.avgPrice) * closing;

Why it is wrong:
    - The formula works for closing a LONG position, but it gives the wrong result when closing a SHORT position.

    In a short position, the trader first sells an option and later buys it back.

    For example:
        - Sell 1 lot ( 75 Units ) at 100 rupees
        - Later, buy back the same lot at 120 rupees
        The trader sold at ₹100 but had to buy back at ₹120.

        Actual realised P&L:
            (100 - 120) x 75 = -1500
        
        But the supplied code calculates:
            (120 - 100) x 75 = +1500

What the trader sees:
    - The trader actually made loss of 1500 rupees, but the application displays a profit of 1500 rupees. This can seriously mislead the trader about their trading performance.

Severity: Critical

### Bug 4 – Incorrect Average Price When Reversing a Position

Location: buildPositions(), inside the reducing a position condition.

pos.qty += signed;

Why it is wrong:
    - A position reversal happens when a trader places an opposite-side order larger than their existing position.

    For example:
        - Buy 1 lot ( 75 units ) at 100 rupees. The trader now has a long position of 75 units.
        - Sell 2 lots (150 units) at 120 rupees.

    The second trade has two parts:
        - Sell 1 lot to close the existing long position.
        - Sell the remaining 1 lot to open a new short position.

What the trader sees:
    Suppose the LTP becomes 110
    
    - Actual short-position unrealised P&L: ((120 - 110) x 75 = +750)
    - Code unrealised P&L, using the old average price of 100: ((110 - 100) x -75 = -750)

    The application displays a loss of 750 rupees instead of an actual profit of 750 rupees.

Severity: Critical

### Bug 5 – Incorrect Turnover Calculation

Location: dayPnl(), inside the charges calculation loop.

const turnover = f.price * f.lots;

Why it is wrong:
    -The code calculates turnover using the premium price and number of lots but ignores the number of units in each lot.

    For example:
        - Premium price = 100 rupees
        - Lots = 1
        - Lot size = 75 units

        Actual turnover = 100 × 1 × 75 = 7500

        However, the code calculates turnover as 100 × 1 = 100

What the trader sees:
    -Since STT is calculated using turnover, the application calculates lower charges than expected. This can make the displayed net P&L higher than it should be.

Severity: High

### Bug 6 – STT Charged on Both BUY and SELL Transactions

Location: dayPnl(), inside the charges calculation loop.

charges += turnover * STT_RATE;

Why it is wrong:
    - The code applies STT to every fill without checking whether it is a BUY or SELL transaction.

    - Under the standard Indian options STT treatment, STT applies to the sale transaction, not the purchase transaction.

    For example:
        - BUY 1 lot at 100: turnover = 7500.
        - SELL 1 lot at 120: turnover = 9000.
        - Illustrative STT rate = 0.001.

        Expected STT = ₹9,000 × 0.001 = 9

        However, the code calculates STT on both transactions, resulting in ₹16.50.

What the trader sees:
    - The application overstates STT charges, making the displayed net P&L lower than it should be.

Severity: High

### Bug 7 – Brokerage May Be Charged Per Fill Instead of Per Order

Location: dayPnl(), inside the charges calculation loop.

charges += BROKERAGE_PER_ORDER;

Why it is wrong:
    - The code adds brokerage for every fill, even though the constant is named BROKERAGE_PER_ORDER.

    - A single broker order can sometimes be executed through multiple fills.

    For example: 
        - if one order of 2 lots is executed as two separate fills, the code charges 20 for each fill, resulting in 40 instead of 20.

        - Additionally, the Fill type does not contain an orderId, so the code cannot identify which fills belong to the same order.

What the trader sees:
    - Brokerage may be overstated, causing the displayed charges to be higher and net P&L to be lower than expected.

Severity: Medium (depends on how the broker provides fill and order data)

### Bug Rank

1. BUG 1 - Incorrect Initial Average Price
2. BUG 2 - Incorrect Quantity - Weighted Average Price
3. Bug 3 – Incorrect Realised P&L for Short Positions
4. Bug 4 – Incorrect Average Price When Reversing a Position
5. Bug 5 – Incorrect Turnover Calculation
6. Bug 6 – STT Charged on Both BUY and SELL Transactions
7. Bug 7 – Brokerage May Be Charged Per Fill Instead of Per Order


### Test command
node --test part-b/tests/positions.test.ts

## Did You Use AI for This Part?

**Yes, I used ChatGPT for assistance during this part and also while developing the overall project.**

I want to be completely honest about my experience. Before starting this assignment, I had almost zero knowledge of options trading. Concepts such as trading strategies, assets, buying calls, buying puts, and analysing trading positions were completely new to me.

To understand the basics, I first watched an options chain tutorial on YouTube. From that video, I was able to understand approximately 50% of the basic concepts. I knew that I would not understand everything perfectly from watching just one video, but it gave me a starting point.

After that, I started developing the project myself. I implemented features such as the option chain, creating strategy legs, uploading data, and building strategies. However, when I reached the calculation and analysis part, I was not fully confident in my understanding of trading concepts. Therefore, I took help from ChatGPT to understand the calculations and verify whether the results and logic were correct.

The same approach was followed in Part B. I independently identified some bugs, including the incorrect average price calculation, incorrect turnover calculation, and STT charge calculation. For the remaining issues, I used ChatGPT to understand the code, identify possible problems, and learn their impact. I then reviewed and understood those issues before documenting them in `REVIEW.md`. I also wrote and executed a unit test to verify the incorrect initial average price calculation.

I understand that relying on AI does not replace understanding the actual concepts. I used it as a learning and guidance tool, not just to generate answers or code.

**I believe in my ability to learn.** If I get a similar task in the future, I am confident that I will be able to understand the domain, research the concepts, and complete the work more independently because of what I have learned during this project.