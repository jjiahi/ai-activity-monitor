# AI activity monitor

One page that shows what several AI accounts and scheduled programs on a few computers are doing: which jobs run, how much of each limit is left, and what comes next.

**See it: <https://jjiahi.github.io/ai-activity-monitor/>**

The page is a saved copy without live data. It shows one real moment; its time stands at the top. The Play button goes through the busiest moment of each hour of the last days and of each day before. Some names are given in general words, and the restart time and the sign of the bot are examples.

- `index.html`: the page, plain HTML
- `style.css`: its look, light and dark
- `page.js`: switches between the boxes and tabs, and plays the hours
- `hours/`: the data of the Play button, one file for each moment, and `list.js` with their names
- `guide-page.html`, `guide-feeder.html`, `guide-night.html`: how the page, the shared queue and the nightly run work
