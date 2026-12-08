# AI Usage

I used ChatGPT during the development of OptionLens to understand options trading concepts, review code, identify possible bugs and improve my implementation.

I did not blindly copy AI-generated suggestions. I tried to understand the logic, verify calculations and test important functionality before using it.

## 1. Most Useful Prompts

These are some of the prompts I used during development:

1. **Understanding Options Concepts:** Explain option strategies, option pricing, IV and Greeks in simple language with examples.
2. **System Design:** How should I structure an options strategy analyser using a TypeScript backend, PostgreSQL, MongoDB and a Next.js frontend?
3. **Code Review:** Review this position and P&L calculation code. Find logical mistakes and explain their impact with numerical examples.
4. **AI Strategy Explanation:** Help me create a system prompt that explains an options strategy using only the supplied data without inventing values or giving investment advice.
5. **Testing:** Help me write unit tests for position calculations and identify edge cases that could produce incorrect P&L.


## 2. How I Checked AI Suggestions

I used AI suggestions as guidance, not as final answers. For example, during Part B, I reviewed the original position calculation code and checked the average price, realised P&L, turnover and other calculations using numerical examples.

I found that the initial average price calculation was incorrect. For a first BUY at ₹100, the code returned ₹50 instead of ₹100. I verified this by running a test against the original code.

I kept the original code unchanged and used the test result to demonstrate the issue.

## 3. How I Used AI During Development

I used ChatGPT mainly to understand unfamiliar options trading concepts, discuss system design, review code and improve the AI strategy explanation prompt.

I also used documentation and YouTube videos to learn the basics of options trading. I tried to understand the suggestions before implementing them.

## 4. My Learning

Before this assignment, I had limited knowledge of options trading. While building OptionLens, I learned about option strategies, option pricing, Greeks, implied volatility and payoff calculations.

This project also taught me that financial calculations need careful verification because even a small logical mistake can produce incorrect P&L results.