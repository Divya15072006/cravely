// Demonstration data for Cravely (Editorial Food Discovery & Ordering)

export const LOCATIONS = [
  'Bandra West, Mumbai',
  'Indiranagar, Bengaluru',
  'Hauz Khas, New Delhi',
  'Jubilee Hills, Hyderabad',
];

export const LOCATION_COORDS = {
  'Bandra West, Mumbai': { lat: 19.0596, lng: 72.8295 },
  'Indiranagar, Bengaluru': { lat: 12.9784, lng: 77.6408 },
  'Hauz Khas, New Delhi': { lat: 28.5494, lng: 77.2001 },
  'Jubilee Hills, Hyderabad': { lat: 17.4326, lng: 78.4071 },
};

export const CATEGORIES = [
  {
    id: 'indian',
    name: 'Indian',
    subtitle: 'Slow-simmered gravies & tandoor classics',
    image:
      'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'italian',
    name: 'Italian',
    subtitle: 'Hand-rolled pasta & wood-fired sourdough',
    image:
      'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'pizza',
    name: 'Pizza',
    subtitle: 'Blistered Neapolitan crusts & aged mozzarella',
    image:
      'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'burgers',
    name: 'Burgers',
    subtitle: 'Brioche buns, aged cheddar & house relishes',
    image:
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'chinese',
    name: 'Chinese',
    subtitle: 'Wok-tossed noodles & hand-folded dim sum',
    image:
      'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'mexican',
    name: 'Mexican',
    subtitle: 'Heirloom corn tacos & charred tomatillo salsa',
    image:
      'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'healthy',
    name: 'Healthy Food',
    subtitle: 'Seasonal grain bowls & cold-pressed greens',
    image:
      'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'desserts',
    name: 'Desserts',
    subtitle: 'Single-origin cacao tarts & warm viennoiserie',
    image:
      'https://images.unsplash.com/photo-1541783245831-57d6fb0926d3?auto=format&fit=crop&w=900&q=80',
  },
];

export const RESTAURANTS = [
  {
    id: 'saffron-and-ember',
    name: 'Saffron & Ember',
    cuisine: 'Indian',
    collection: 'Chef’s Favourites',
    priceCategory: '₹1,100 for two',
    rating: 4.8,
    deliveryTime: '30–40 min',
    deliveryFee: 45,
    neighborhood: 'Bandra West',
    coords: { lat: 19.0607, lng: 72.8362 },
    description:
      'Regional North Indian dishes cooked over charcoal, pairing heirloom spice blends with slow-fermented breads.',
    heroImage:
      'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1200&q=80',
    menu: [
      {
        id: 'se-1',
        category: 'Mains',
        dietaryTag: 'Vegetarian · Chef’s Signature',
        name: '24-Hour Dal Bukhara',
        description:
          'Whole black urad lentils simmered overnight over charcoal with ginger, tomatoes, and cultured white butter.',
        price: 440,
        image:
          'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80',
      },
      {
        id: 'se-2',
        category: 'Tandoor',
        dietaryTag: 'Vegetarian · Chargrilled',
        name: 'Smoked Paneer Tikka',
        description:
          'Cottage cheese marinated in hung curd, Kashmiri chilli, and roasted gram flour, charred over embers.',
        price: 390,
        image:
          'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=800&q=80',
      },
      {
        id: 'se-3',
        category: 'Breads',
        dietaryTag: 'Vegetarian · Clay Oven',
        name: 'Truffle & Garlic Naan',
        description:
          'Leavened clay-oven flatbread brushed with roasted garlic ghee, fresh coriander, and black truffle oil.',
        price: 140,
        image:
          'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80',
      },
    ],
  },
  {
    id: 'forno-antico',
    name: 'Forno Antico',
    cuisine: 'Italian',
    collection: 'Worth the Craving',
    priceCategory: '₹1,200 for two',
    rating: 4.9,
    deliveryTime: '25–35 min',
    deliveryFee: 40,
    neighborhood: 'Pali Hill',
    coords: { lat: 19.0669, lng: 72.8273 },
    description:
      'Neighborhood pasta kitchen and wood-fired oven crafting 48-hour fermented sourdough pies and fresh egg tagliatelle.',
    heroImage:
      'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1200&q=80',
    menu: [
      {
        id: 'fa-1',
        category: 'Wood-Fired Pizza',
        dietaryTag: 'Vegetarian · 48h Sourdough',
        name: 'Margherita Verace',
        description:
          'San Marzano tomato passata, fior di latte mozzarella, fresh sweet basil, and cold-pressed olive oil.',
        price: 520,
        image:
          'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=800&q=80',
      },
      {
        id: 'fa-2',
        category: 'Fresh Pasta',
        dietaryTag: 'Vegetarian · Handmade',
        name: 'Brown Butter & Sage Ravioli',
        description:
          'Handmade pasta parcels filled with roasted butternut squash and ricotta in nutty brown butter.',
        price: 560,
        image:
          'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=800&q=80',
      },
    ],
  },
  {
    id: 'atelier-cacao',
    name: 'Atelier Cacao & Crumb',
    cuisine: 'Desserts',
    collection: 'Hidden Gems',
    priceCategory: '₹700 for two',
    rating: 4.7,
    deliveryTime: '20–30 min',
    deliveryFee: 35,
    neighborhood: 'Khar West',
    coords: { lat: 19.0702, lng: 72.8338 },
    description:
      'Small-batch patisserie working with single-estate Idukki chocolate, roasted hazelnuts, and cultured French butter.',
    heroImage:
      'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1200&q=80',
    menu: [
      {
        id: 'ac-1',
        category: 'Tarts & Cakes',
        dietaryTag: 'Single-Origin Cacao',
        name: '70% Dark Chocolate & Caramel Tart',
        description:
          'Crisp cocoa sablé shell layered with salted muscovado caramel and silky dark chocolate ganache.',
        price: 340,
        image:
          'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80',
      },
      {
        id: 'ac-2',
        category: 'Viennoiserie',
        dietaryTag: 'Contains Espresso',
        name: 'Espresso Tiramisu Cup',
        description:
          'Savoiardi biscuits soaked in freshly pulled espresso, layered with whipped mascarpone and cocoa dust.',
        price: 310,
        image:
          'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=800&q=80',
      },
    ],
  },
  {
    id: 'hearth-and-brioche',
    name: 'Hearth & Brioche',
    cuisine: 'Burgers',
    collection: 'Late Night Cravings',
    priceCategory: '₹750 for two',
    rating: 4.6,
    deliveryTime: '25–35 min',
    deliveryFee: 30,
    neighborhood: 'Linking Road',
    coords: { lat: 19.0645, lng: 72.8351 },
    description:
      'Craft smash burgers on house-baked potato brioche buns with caramelized onion jam and triple-cooked fries.',
    heroImage:
      'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=1200&q=80',
    menu: [
      {
        id: 'hb-1',
        category: 'Burgers',
        dietaryTag: 'House Brioche',
        name: 'Caramelized Onion & Aged Cheddar Burger',
        description:
          'Seared patty, sharp aged cheddar, slow-cooked balsamic onion jam, and smoked garlic aioli on toasted brioche.',
        price: 410,
        image:
          'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80',
      },
      {
        id: 'hb-2',
        category: 'Sides',
        dietaryTag: 'Vegetarian · Triple-Cooked',
        name: 'Rosemary Sea-Salt Fries',
        description:
          'Hand-cut skin-on potatoes tossed with crisp rosemary leaves and flaky sea salt.',
        price: 190,
        image:
          'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=800&q=80',
      },
    ],
  },
];