# Sensaari data app: how to run it and change it

You do not need to install anything to start.

## Run it
1. Unzip the folder.
2. Double-click `index.html`. The app opens in your browser.

The products and readings are made-up samples, so it works without a real product.

## The files
| File | What it does |
|---|---|
| `index.html` | The screen layout and the colours |
| `app.js` | What the buttons, chart and download do |
| `connector.js` | Talks to the products. Today it only pretends to. |

## Change it
Open a file in a text editor (Visual Studio Code is free), edit, save, then refresh the browser.

- **Main colour:** in `index.html`, find `--head:light-dark(#0b4a7f,#0a3558)`. The first colour is for light mode, the second for dark mode.
- **Product names, serial numbers and measurements:** in `connector.js`, edit the list that starts with `const products`.
- **The "Test version" line:** in `index.html`, find `class="sample"`. Keep it until real products are connected.

## Connect your real products
Only `connector.js` has to change. It must provide these five functions, described at the top of the file:
`scan`, `connect`, `readNow`, `readLog`, `disconnect`.

To write them, a developer (or Claude) needs, for each product:
- how it connects: Bluetooth, Wi-Fi or USB
- the communication document from whoever wrote its firmware (Bluetooth service and characteristic IDs, or the Wi-Fi/USB commands)
- one example of its saved log data
- one real unit to test with

## Make it a phone app
The same files can be wrapped into Android and iPhone apps with a free tool called Capacitor.
Do this after one real product works, because Bluetooth and USB access need phone-specific parts.
