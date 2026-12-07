/* ==========================================================================
   Banyan Tree Café: business details
   Edit this one file to update hours, phone, links and the contact form.
   Hours use 24h "HH:MM" in India Standard Time. Day 0 = Sunday.
   ========================================================================== */
window.BTC_CONFIG = {
  name: 'Banyan Tree Café',
  phoneDisplay: '+91 96190 33000',
  phoneHref: 'tel:+919619033000',

  address: {
    line1: 'Ground Floor, IF.BE',
    line2: '7/9 Calicut Street, Ballard Estate',
    line3: 'Fort, Mumbai 400001',
  },

  timezone: 'Asia/Kolkata',
  // One or more [open, close] ranges per day. Use [] for a closed day.
  hours: {
    0: [['08:00', '22:00']],
    1: [['08:00', '22:00']],
    2: [['08:00', '22:00']],
    3: [['08:00', '22:00']],
    4: [['08:00', '22:00']],
    5: [['08:00', '22:00']],
    6: [['08:00', '22:00']],
  },

  links: {
    maps: 'https://www.google.com/maps/search/?api=1&query=Banyan+Tree+Cafe+IF.BE+Calicut+Street+Ballard+Estate+Mumbai',
    mapsEmbed: 'https://www.google.com/maps?q=Banyan+Tree+Cafe,+Calicut+Street,+Ballard+Estate,+Fort,+Mumbai&z=17&output=embed',
    instagram: 'https://www.instagram.com/banyantree_cafe/',
    instagramHandle: '@banyantree_cafe',
    district: 'https://www.district.in/dining/mumbai/banyan-tree-cafe-fort',
    swiggy: 'https://www.swiggy.com/restaurants/banyan-tree-cafe-fort-colaba-mumbai-600038',
    linktree: 'https://linktr.ee/banyantree_cafe',
  },

  ratings: [
    { source: 'Google', score: '4.3', count: '1.6K+ ratings' },
    { source: 'Zomato / District', score: '4.4', count: '2.5K+ ratings' },
  ],

  /* Contact form
     1) formEndpoint: paste a Formspree / Getform / Basin URL to receive messages by email.
     2) Otherwise, if email is set, the form opens the visitor's mail app.
     3) Otherwise it opens WhatsApp to the number below. */
  formEndpoint: '',
  email: '',
  whatsapp: '919619033000',
};
