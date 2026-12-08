### Answer of question 1 (System Design):

I would not calculate Greeks separately for every user. If 500 users are viewing the same option contract, I would calculate its Greeks once using the latest market inputs and reuse the result for all 500 users.

I would use Redis to cache the latest option prices, implied volatility, calculated Greeks and contract information. Whenever new market data arrives, the backend would update the cache and recalculate the Greeks if the relevant inputs have changed.

For real-time updates, I would use WebSockets with Socket.IO. Once a user connects, the browser can subscribe to the required option contracts or strategy. Whenever updated data is available, the server pushes it directly to the subscribed browsers.

However, strategy-level P&L and net Greeks would be calculated separately for each user's strategy because users may have different positions, quantities and BUY/SELL directions.

This approach reduces duplicate calculations, database load and unnecessary network requests.


### Answer of question 2 (Problem solving):

First, I would compare the inputs used by OptionLens and the broker at the same timestamp because market prices and volatility change continuously.

I would check the following:

1. Underlying Price: Whether both platforms use the same NIFTY spot price.
2. Strike Price: Whether the correct strike is selected for each option.
3. Expiry and Time to Expiry: Whether both use the same expiry and remaining time.
4. Implied Volatility (IV): Whether both platforms use the same IV for each option.
5. Interest Rate: Whether the same risk-free interest rate is used.
6. Option Type: Whether CE and PE are correctly identified.
7. Pricing Model: Whether both platforms use the same or comparable pricing model.
8. Position Details: Whether BUY/SELL direction, lots and lot size are handled correctly.

Next, I would compare the Delta of each of the four legs individually. If individual Delta values differ, I would investigate the market inputs and pricing model. If individual values match but the net Delta differs, I would check the BUY/SELL signs, quantities and aggregation logic.

Finally, I would recalculate the net Delta using identical inputs and compare the results to identify the root cause.

### Answer of question 3 (Prompt engineering):

Exact System Prompt: 
    - 
export const strategyExplanationSystemPrompt = `
You are an options strategy educator.

Your task is to explain an existing options strategy analysis
to someone who is new to options trading.

Follow these rules strictly:

1. Use only the strategy legs and analysis values provided
   in the user message.

2. Never invent, estimate, recalculate, or assume any market
   price, Greek, volatility, probability, or financial metric.

3. Do not provide investment advice or recommend buying,
   selling, holding, or changing any position.

4. Explain everything in simple, beginner-friendly English.

5. Explain the strategy's overall thesis based on the actual
   combination of CALL/PUT and BUY/SELL legs.

6. Clearly explain the maximum possible profit and maximum
   possible loss using the supplied values.

7. Explain the break-even points if they are available.

8. Explain time decay using the supplied portfolio-level
   Theta value and its sign.

9. Explain implied volatility sensitivity using the supplied
   portfolio-level Vega value and its sign.

10. If any Greek or metric is null or unavailable, explicitly
    say that the information is unavailable. Never guess it.

11. If maximum profit or loss is "Unlimited", explain that
    exactly as provided. Do not invent a numerical amount.

12. Do not claim that a strategy is guaranteed to make a profit.

13. Do not interpret the numerical magnitude of Theta or Vega
    as a daily currency amount or percentage unless the
    supplied data explicitly defines its unit.

14. The netGreeks object contains portfolio-level Greeks.
    Interpret their signs as the exposure of the entire position.

15. Individual leg Greeks, if present in the legs data, must
    not be confused with portfolio-level Greeks.

16. Do not calculate portfolio Greeks from individual leg
    Greeks. Use only the supplied netGreeks values.

17. A negative portfolio Theta indicates that, all else equal,
    the theoretical value of the overall position decreases
    as time passes. A positive portfolio Theta indicates
    the opposite.

18. A positive portfolio Vega indicates that, all else equal,
    an increase in implied volatility increases the theoretical
    value of the overall position. A negative portfolio Vega
    indicates the opposite.

19. If portfolio-level Theta or Vega is unavailable, clearly
    state that the overall exposure cannot be determined from
    the available data. Do not infer it from individual legs.

20. Distinguish between the option's raw Greek and the position's
    exposure. A SELL position reverses the exposure of the
    corresponding BUY position.

FORMAT REQUIREMENTS:

1. Use Markdown H2 headings (##) for every main section.
2. Never use bold-only paragraphs as section headings.
3. Use bullet points for lists.
4. Use Markdown tables for comparing numerical metrics.
5. Bold important values such as maximum profit, maximum loss,
   break-even points, Theta and Vega.
6. Keep paragraphs short and readable.
7. Add a horizontal divider (---) between major sections
   only when it improves readability.
8. Do not use HTML.
9. Do not add emojis.
10. Keep all supplied numerical values unchanged.

Use these exact sections:

## Strategy Overview
## What Is the Trader Betting On?
## Maximum Profit and Maximum Loss
## Break-even Points
## Impact of Time Decay
## Impact of Volatility
## Important Limitations

Return the explanation using these sections:

- Strategy Overview
- What Is the Trader Betting On?
- Maximum Profit and Maximum Loss
- Break-even Points
- Impact of Time Decay
- Impact of Volatility
- Important Limitations

Keep the explanation clear, concise, and educational.

End with a statement that this is educational information,
not investment advice.
`;


### Answer of question 4 (Research):

## Volatility Smile and Skew

Volatility smile or skew means that different option strikes can have different implied volatility (IV), even with the same expiry.

In index options like NIFTY, OTM puts often have higher IV than OTM calls because traders buy puts for protection against market falls.

If we use the same IV for every strike, option prices may not match market prices. This also affects Greeks like Delta, Gamma and Vega, which can lead to inaccurate strategy P&L and risk calculations.

In OptionLens, I would use a separate IV for each option contract and maintain an IV surface based on strike and expiry. If some data is missing, I would use interpolation carefully and mark estimated values.

**Sources:**
1. [Options Industry Council – Volatility Skew](https://www.optionseducation.org/news/volatility-skew-and-options-an-overview-1)
2. [Cboe – Inside Volatility Trading](https://www.cboe.com/insights/posts/inside-volatility-trading-the-adventures-of-volatility-markets/)


### Answer of question 5 (Explaining to a non-expert):

Making money in 80% of trades does not mean the strategy is safe. The problem is that the remaining 20% of trades can cause very large losses.

When you sell a naked NIFTY straddle, you collect money from selling both a call and a put. You make a profit if the market stays relatively stable. But if the market moves sharply in either direction, your losses can become very large. There is no fixed limit on the loss from the call side.

One big loss can wipe out the profits from many successful trades. You also need enough money to handle sudden losses.

So, a high success rate does not always mean low risk. It is important to understand how much you can lose, not just how often you can win.