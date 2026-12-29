/* YOUR DETAILS. This is the main file to change.
   Type between the quote marks '...', save, then refresh the page in the browser.
   If your text has an apostrophe, write it with a backslash first: it\'s

   Anything left empty shows as "To add" while draft is true,
   and is hidden once draft is false. */

window.SITE = {
  draft: true,          // change to false when all your real details are in

  logo: '',             // put your logo in the images folder, then write its file name, e.g. 'logo.png'

  email: '',            // the contact form also sends to this address
  phone: '',            // with country code
  address: '',
  hours: '',

  /* PRODUCTS. These four are samples taken from the test app, not your real products.
     Copy a whole { ... }, block to add one. Delete a block to remove one.
     photo:   put the picture in the images folder and write its file name, e.g. 'monitor.jpg'
     drawing: shown while there is no photo. Choose air, logger, co2 or outdoor.
     group:   the heading it goes under in the Products menu and on the Products page.
              Products with the same group are shown together.
     sample:  change to false when the product is real. */
  products: [
    {
      id: 'air', name: 'Room air monitor', group: 'Indoor air', sample: true, photo: '', drawing: 'air',
      text: 'Sits on a desk or shelf and records the air in one room.',
      measures: ['PM2.5', 'PM10', 'CO₂', 'Temperature', 'Humidity'],
      specs: { 'Model number': '', 'Measuring range': '', 'Power': '', 'Size': '' },
    },
    {
      id: 'logger', name: 'Temperature logger', group: 'Temperature', sample: true, photo: '', drawing: 'logger',
      text: 'Records temperature and humidity through a probe on a cable.',
      measures: ['Temperature', 'Humidity'],
      specs: { 'Model number': '', 'Measuring range': '', 'Power': '', 'Size': '' },
    },
    {
      id: 'co2', name: 'CO₂ meter', group: 'Indoor air', sample: true, photo: '', drawing: 'co2',
      text: 'Records CO₂, so you can see when a room needs fresh air.',
      measures: ['CO₂', 'Temperature', 'Humidity'],
      specs: { 'Model number': '', 'Measuring range': '', 'Power': '', 'Size': '' },
    },
    {
      id: 'outdoor', name: 'Outdoor station', group: 'Outdoor air', sample: true, photo: '', drawing: 'outdoor',
      text: 'Mounts on a pole and records dust, temperature and humidity outside.',
      measures: ['PM2.5', 'PM10', 'Temperature', 'Humidity'],
      specs: { 'Model number': '', 'Measuring range': '', 'Power': '', 'Size': '' },
    },
  ],
};
