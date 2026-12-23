# DSA
learning DSA -

## DSA memory lab

Live at https://dsa-memory-lab.vercel.app

104 problems with 263 solutions, from brute force to best, in Java, JavaScript, TypeScript and C#. Step line by line and watch the call stack, the heap and the cost of every line, or paste your own Java.

It is a static site with no build step and no dependencies. Open it with any static server, for example `npx serve .`

| File | What it holds |
| --- | --- |
| `engine.js` | Java parser and interpreter that records memory after every step |
| `lessons.js`, `roadmap.js` | The problems, explanations and roadmap order |
| `ways.js` | The other solutions of each problem, slowest first |
| `translate.js`, `bangs.js` | Turns the Java into JavaScript, TypeScript and C#, line by line |
| `app.js` | The page: code panel, memory drawing, growth lab, quiz |

Addresses are simulated. Object sizes follow a 64-bit HotSpot JVM.
