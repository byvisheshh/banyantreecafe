/* ==========================================================================
   Banyan Tree Café: counter menu
   Dish names and descriptions come from published coverage of the café
   (see IMAGE_CREDITS.md → Sources). Check them against today's menu.

   Fields:
     name   dish name
     desc   short description ('' to hide)
     diet   'veg' | 'egg' | 'nonveg' | null (null hides the marker)
     tags   any of: 'spicy', 'vegan', 'gf', 'dairy-free', 'favourite'
     price  number in ₹, or null. When set, a dotted leader + price appears.
   ========================================================================== */
window.BTC_MENU = {
  featured: {
    label: 'Plate of the season',
    name: 'When in Italy',
    desc: 'Burrata on a bed of greens with basil, plum tomatoes, a balsamic reduction, herby pesto and microgreens. Order the large; it is meant for sharing.',
    diet: 'veg',
    price: null,
    img: 'assets/img/salad-when-in-italy.jpg',
    remote: 'https://img-cdn.thepublive.com/filters:format(webp)/hospibuz/media/post_attachments/wp-content/uploads/2022/07/When-In-Italy-819x1024.jpg',
  },

  categories: [
    {
      id: 'breakfast',
      title: 'All-Day Breakfast',
      note: 'Eggs any way, any hour',
      items: [
        { name: 'Eggs, My Way', desc: 'Eggs cooked the way you like them.', diet: 'egg', tags: ['favourite'], price: null },
        { name: 'The Breakfast Club', desc: '', diet: 'egg', tags: [], price: null },
        { name: 'Heart Healthy Omelette', desc: 'Goat cheese melted inside, folded around spinach and mushrooms.', diet: 'egg', tags: [], price: null },
        { name: 'Eggs Benedict', desc: 'Poached eggs and hollandaise, with bacon.', diet: 'nonveg', tags: [], price: null },
        { name: 'Avocado Toast', desc: 'Smashed avocado on toasted bread.', diet: 'veg', tags: [], price: null },
        { name: 'Classic Pancakes', desc: 'A stack with your choice of two toppings.', diet: 'egg', tags: [], price: null },
        { name: 'Waffles', desc: '', diet: 'egg', tags: [], price: null },
        { name: 'French Toast', desc: 'With a warm fruit compote.', diet: 'egg', tags: [], price: null },
        { name: 'Yoghurt Bowl', desc: '', diet: 'veg', tags: [], price: null },
      ],
    },
    {
      id: 'salads',
      title: 'Hugs in a Salad Bowl',
      note: 'Medium serves two, large serves three, or build your own',
      items: [
        { name: 'Good Vibes', desc: 'Avocado, rocket, radish and dried cranberries in a lemon vinaigrette.', diet: 'veg', tags: ['favourite'], price: null },
        { name: 'When in Italy', desc: 'Burrata, basil, plum tomatoes, balsamic reduction, pesto, microgreens.', diet: 'veg', tags: [], price: null },
        { name: 'Back to Balsamic', desc: 'Grilled vegetables in balsamic with caramelised almonds and sautéed kale.', diet: 'veg', tags: [], price: null },
        { name: 'Raining Grains', desc: 'Barley pearls, nuts, berries, arugula and baby spinach, honey-mustard dressing.', diet: 'veg', tags: [], price: null },
        { name: 'Power Up', desc: 'Quinoa, kale, fresh herbs and slivers of dried turmeric root.', diet: 'veg', tags: [], price: null },
        { name: 'A Trip to Chinatown', desc: 'Spicy chicken, bok choy, crunchy vegetables, crushed peanuts, coriander-root dressing.', diet: 'nonveg', tags: ['spicy'], price: null },
        { name: 'Casablanca', desc: 'Moroccan-spiced chicken over greens.', diet: 'nonveg', tags: [], price: null },
        { name: 'Beach, Please!', desc: 'Calamari with Asian slaw and sesame in a sweet-and-spicy chilli sauce.', diet: 'nonveg', tags: ['spicy'], price: null },
        { name: 'Bacon Me Crazy', desc: '', diet: 'nonveg', tags: [], price: null },
        { name: 'Caesar’s', desc: 'The classic.', diet: null, tags: [], price: null },
      ],
    },
    {
      id: 'toasties',
      title: 'Toasties & Sandwiches',
      note: 'Brown or white bread',
      items: [
        { name: 'Bombay Bhaji Toastie', desc: '', diet: 'veg', tags: [], price: null },
        { name: 'Mutton Kheema Toastie', desc: '', diet: 'nonveg', tags: [], price: null },
        { name: 'Masala Prawns Toastie', desc: '', diet: 'nonveg', tags: [], price: null },
        { name: 'Bombay Sandwich', desc: 'Potato, beetroot, cucumber, onion, tomato and mint chutney.', diet: 'veg', tags: [], price: null },
        { name: 'Smoke on the Salmon', desc: 'Smoked salmon, cream cheese and arugula on a multigrain bagel.', diet: 'nonveg', tags: [], price: null },
        { name: 'Mushroom Toast', desc: 'An open sandwich piled with mushrooms.', diet: 'veg', tags: [], price: null },
      ],
    },
    {
      id: 'pies',
      title: 'Square Pies',
      note: 'Served with mushy green peas',
      items: [
        { name: 'Salmon & Cream', desc: '', diet: 'nonveg', tags: [], price: null },
        { name: 'Chicken Keema', desc: '', diet: 'nonveg', tags: [], price: null },
        { name: 'Chick Next Door', desc: 'Chickpeas in a rustic tomato sauce.', diet: 'veg', tags: [], price: null },
      ],
    },
    {
      id: 'mains',
      title: 'Mains',
      note: 'Simple plates, done properly',
      items: [
        { name: 'Salmon Says', desc: 'Grilled Atlantic salmon, lemon butter sauce, mashed potatoes.', diet: 'nonveg', tags: ['favourite'], price: null },
        { name: 'The Griller', desc: 'Grilled chicken, a herb jus simmered for 10+ hours, garlic mash, sautéed vegetables.', diet: 'nonveg', tags: [], price: null },
        { name: 'The No-Meat Cheat', desc: 'Grilled tofu, herb jus, basil, garlic mash, sautéed vegetables.', diet: 'veg', tags: [], price: null },
        { name: 'Seared Fish', desc: 'Catch of the day, lemon-caper butter, creamy mash and asparagus.', diet: 'nonveg', tags: [], price: null },
        { name: 'Fish N Chips', desc: '', diet: 'nonveg', tags: [], price: null },
        { name: 'Ratatouille', desc: '', diet: 'veg', tags: [], price: null },
        { name: 'Gluten-Free Pasta', desc: '100% vegan and made your way.', diet: 'veg', tags: ['vegan', 'gf'], price: null },
      ],
    },
    {
      id: 'drinks',
      title: 'Juices, Smoothies & Shakes',
      note: 'Pressed and blended to order',
      items: [
        { name: 'Oh, Honey', desc: 'Honeydew melon and pomegranate.', diet: 'veg', tags: [], price: null },
        { name: 'The Sunset Squeeze', desc: 'Apple, orange and ginger.', diet: 'veg', tags: [], price: null },
        { name: 'D-Tox', desc: 'Spinach, carrot, cucumber, tomato, celery and mint.', diet: 'veg', tags: [], price: null },
        { name: 'Green Junkie', desc: 'Baby spinach, kiwi, mango, basil and lemon. Dairy-free.', diet: 'veg', tags: ['dairy-free', 'favourite'], price: null },
        { name: 'Strawberry Skies', desc: 'Strawberry, mint, rice crisps and Greek yoghurt.', diet: 'veg', tags: [], price: null },
        { name: 'All Things Keto', desc: 'The keto-friendly milkshake.', diet: 'veg', tags: [], price: null },
        { name: 'Opposites Attract', desc: '', diet: 'veg', tags: [], price: null },
        { name: 'Iced Coffee', desc: '', diet: 'veg', tags: [], price: null },
        { name: 'Hot Chocolate', desc: '', diet: 'veg', tags: [], price: null },
      ],
    },
    {
      id: 'desserts',
      title: 'Desserts',
      note: 'Save room',
      items: [
        { name: 'Baked Cheesecake', desc: 'With a berry compote.', diet: 'egg', tags: ['favourite'], price: null },
        { name: 'Mud Cake', desc: '', diet: 'egg', tags: [], price: null },
        { name: 'Apple Pie', desc: '', diet: null, tags: [], price: null },
        { name: 'Chocolate Mousse', desc: '', diet: 'egg', tags: [], price: null },
      ],
    },
  ],
};
