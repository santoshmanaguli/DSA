# DSA
learning DSA -

## DSA memory lab

Step through Java solutions line by line and watch the call stack, the heap and the cost of every line. 106 lessons in roadmap order, plus a box for your own code.

It is a static site with no build step and no dependencies. Open it with any static server, for example `npx serve .`

| File | What it holds |
| --- | --- |
| `engine.js` | Java parser and interpreter that records memory after every step |
| `lessons.js`, `roadmap.js` | The problems, explanations and roadmap order |
| `app.js` | The page: code panel, memory drawing, growth lab, quiz |

Addresses are simulated. Object sizes follow a 64-bit HotSpot JVM.
