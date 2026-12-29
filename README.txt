SENSAARI WEBSITE

OPEN IT
1. Unzip the folder. Do not open the pages from inside the zip.
2. Double-click index.html. It opens in your browser. There is nothing to install.

PUT IN YOUR DETAILS
Open content.js in Notepad (Windows) or TextEdit (Mac). It holds:
- your email, phone, address and opening hours
- your logo
- your products: names, photos, measurements and specifications
Put logo and photo files in the images folder.
Save, then refresh the page in the browser.
When everything is real, change  draft: true  to  draft: false
to remove the "Draft website" line at the top.

CHANGE OTHER TEXT
Open the page's .html file in the same way, change the words, and save.
  index.html      Air quality (the home page)
  products.html   Products
  app.html        App
  contact.html    Contact
The example log on App, and the pictures of the app, use made-up readings.

AIR QUALITY PAGE
The weather and map work once the site is online. The air quality numbers are
made-up samples, marked in yellow, until you switch on the official readings:
1. Make a free account at https://www.data.gov.in and copy your API key.
2. On GitHub, open your repository, then Settings, Secrets and variables, Actions.
   Choose New repository secret. Name: DATA_GOV_KEY   Secret: your key.
   Never put the key in content.js or any other file. Those are public.
3. Choose Add file, Create new file. Name it  .github/workflows/air-data.yml
   Paste in everything from tools/air-data.yml, then Commit changes.
4. Open the Actions tab, choose "Update air quality data", then Run workflow.
   After that it runs by itself about every hour.
If your repository gets a new name or address, change the address at the
top of js/air.js.

CHANGE THE COLOURS
Open css/style.css. The main colours are at the top.

THE OTHER FILES
  js/air.js    runs the air quality page
  js/settings.js  the settings in the top bar
  js/maplibre/ the map software, free to use (licence inside)
  tools/       gets the official air readings on GitHub
  js/site.js   fills the pages from content.js
  app/         a copy of the test app. When you get a newer app, replace this folder.
  fonts/       the lettering, free to use (licence inside)

CONTACT FORM
The form opens the visitor's own email app with the message ready to send to you.
It needs your email address in content.js.

PUT IT ON THE INTERNET
You need a domain name and web hosting. Upload everything in this folder,
keeping the folders as they are, so that index.html is at the top level.
