export const categories = [
  { id: 'electronics', name: 'Electronics', icon: '📱', description: 'TVs, Phones, Laptops & more' },
  { id: 'home-appliances', name: 'Home Appliances', icon: '🏠', description: 'Washing Machines, Fridges & more' },
  { id: 'kitchen', name: 'Kitchen', icon: '🍳', description: 'Mixers, Toasters, Coffee Makers' },
];

export const products = [
  // Electronics
  {
    id: '1',
    name: 'Samsung 55" 4K QLED Smart TV',
    category: 'electronics',
    price: 74999,
    originalPrice: 89999,
    rating: 4.5,
    reviews: 238,
    image: 'https://picsum.photos/seed/tv-samsung/400/300',
    images: [
      'https://picsum.photos/seed/tv-samsung/800/600',
      'https://picsum.photos/seed/tv-samsung-2/800/600',
      'https://picsum.photos/seed/tv-samsung-3/800/600',
    ],
    description:
      'Experience breathtaking picture quality with the Samsung 55" QLED 4K Smart TV. Featuring Quantum Dot technology for vivid, lifelike colors, a 120Hz refresh rate for smooth motion, and built-in Alexa for voice control. Stream your favorites with built-in Wi-Fi and enjoy a premium cinematic experience from the comfort of your home.',
    features: ['4K QLED Display', '120Hz Refresh Rate', 'Built-in Alexa', 'Multiple HDMI Ports', 'Dolby Atmos Sound'],
    inStock: true,
    badge: 'Best Seller',
  },
  {
    id: '2',
    name: 'Apple iPhone 15 Pro Max 256GB',
    category: 'electronics',
    price: 159900,
    originalPrice: 169900,
    rating: 4.8,
    reviews: 512,
    image: 'https://picsum.photos/seed/iphone15/400/300',
    images: [
      'https://picsum.photos/seed/iphone15/800/600',
      'https://picsum.photos/seed/iphone15-2/800/600',
      'https://picsum.photos/seed/iphone15-3/800/600',
    ],
    description:
      'The iPhone 15 Pro Max features a titanium design, the powerful A17 Pro chip, and a pro camera system with a 5x Telephoto lens. Capture stunning photos and videos, enjoy all-day battery life, and experience the future of smartphone technology.',
    features: ['A17 Pro Chip', 'Titanium Build', '5x Telephoto Camera', 'USB-C Connectivity', 'Action Button'],
    inStock: true,
    badge: 'New Arrival',
  },
  {
    id: '3',
    name: 'Dell XPS 15 Laptop (Intel i9, 32GB RAM)',
    category: 'electronics',
    price: 189990,
    originalPrice: 209990,
    rating: 4.6,
    reviews: 178,
    image: 'https://picsum.photos/seed/dell-xps/400/300',
    images: [
      'https://picsum.photos/seed/dell-xps/800/600',
      'https://picsum.photos/seed/dell-xps-2/800/600',
      'https://picsum.photos/seed/dell-xps-3/800/600',
    ],
    description:
      'The Dell XPS 15 is the ultimate performance laptop for professionals and creators. Powered by Intel Core i9 processor with 32GB RAM and 1TB SSD, featuring a stunning 15.6" OLED display with 3.5K resolution. Slim, lightweight, and built to impress.',
    features: ['Intel Core i9 Processor', '32GB DDR5 RAM', '1TB NVMe SSD', '3.5K OLED Display', 'Thunderbolt 4'],
    inStock: true,
    badge: 'Top Rated',
  },
  {
    id: '4',
    name: 'Sony WH-1000XM5 Wireless Headphones',
    category: 'electronics',
    price: 29990,
    originalPrice: 34990,
    rating: 4.7,
    reviews: 445,
    image: 'https://picsum.photos/seed/sony-headphones/400/300',
    images: [
      'https://picsum.photos/seed/sony-headphones/800/600',
      'https://picsum.photos/seed/sony-headphones-2/800/600',
    ],
    description:
      'Industry-leading noise cancellation headphones with exceptional sound quality. Up to 30 hours of battery life, multipoint connection to two devices simultaneously, and ultra-comfortable design for all-day wear.',
    features: ['30hr Battery Life', 'Industry-Leading ANC', 'LDAC Hi-Res Audio', 'Multipoint Connection', 'Quick Charge'],
    inStock: true,
    badge: 'Hot Deal',
  },
  // Home Appliances
  {
    id: '5',
    name: 'LG 8kg Front Load Washing Machine',
    category: 'home-appliances',
    price: 42999,
    originalPrice: 52999,
    rating: 4.4,
    reviews: 302,
    image: 'https://picsum.photos/seed/lg-washing/400/300',
    images: [
      'https://picsum.photos/seed/lg-washing/800/600',
      'https://picsum.photos/seed/lg-washing-2/800/600',
    ],
    description:
      'The LG 8kg Front Load Washing Machine with AI Direct Drive technology automatically detects weight and fabric to deliver optimal washing performance. Steam wash to eliminate bacteria and 6 Motion Direct Drive for gentle fabric care.',
    features: ['8kg Capacity', 'AI Direct Drive', 'Steam Wash', '1400 RPM Spin', 'Inverter Motor'],
    inStock: true,
    badge: 'Sale',
  },
  {
    id: '6',
    name: 'Samsung 253L Double Door Refrigerator',
    category: 'home-appliances',
    price: 32490,
    originalPrice: 38490,
    rating: 4.3,
    reviews: 189,
    image: 'https://picsum.photos/seed/samsung-fridge/400/300',
    images: [
      'https://picsum.photos/seed/samsung-fridge/800/600',
      'https://picsum.photos/seed/samsung-fridge-2/800/600',
    ],
    description:
      'Samsung 253L Double Door Refrigerator with Digital Inverter Technology to save energy and last longer. SpacMax technology provides more usable space inside. All-Around Cooling keeps food fresh longer with even cooling throughout.',
    features: ['253L Capacity', 'Digital Inverter', 'All-Around Cooling', '5 Star Energy Rating', 'Toughened Glass Shelves'],
    inStock: true,
    badge: null,
  },
  {
    id: '7',
    name: 'Dyson V15 Detect Cordless Vacuum',
    category: 'home-appliances',
    price: 52900,
    originalPrice: 59900,
    rating: 4.8,
    reviews: 276,
    image: 'https://picsum.photos/seed/dyson-vacuum/400/300',
    images: [
      'https://picsum.photos/seed/dyson-vacuum/800/600',
      'https://picsum.photos/seed/dyson-vacuum-2/800/600',
    ],
    description:
      'The Dyson V15 Detect uses a laser to reveal microscopic dust on hard floors, and intelligent sensors to automatically increase suction when it detects more dust. Up to 60 minutes run time. HEPA filtration captures 99.99% of particles.',
    features: ['Laser Dust Detection', '60min Battery Life', 'HEPA Filtration', '230 AW Suction', 'LCD Screen'],
    inStock: true,
    badge: 'Premium',
  },
  {
    id: '8',
    name: 'Voltas 1.5 Ton 5 Star Inverter AC',
    category: 'home-appliances',
    price: 38990,
    originalPrice: 44990,
    rating: 4.2,
    reviews: 421,
    image: 'https://picsum.photos/seed/voltas-ac/400/300',
    images: [
      'https://picsum.photos/seed/voltas-ac/800/600',
      'https://picsum.photos/seed/voltas-ac-2/800/600',
    ],
    description:
      'Voltas 1.5 Ton 5 Star Inverter Split AC with 100% copper condenser coil for better heat exchange and durability. Anti-microbial filter ensures clean and healthy air. Energy saving inverter technology with 5-star rating.',
    features: ['5 Star Rating', 'Inverter Compressor', '100% Copper Coil', 'Anti-Microbial Filter', 'Auto Restart'],
    inStock: false,
    badge: null,
  },
  // Kitchen
  {
    id: '9',
    name: 'Philips HL7756 750W Mixer Grinder',
    category: 'kitchen',
    price: 4299,
    originalPrice: 5999,
    rating: 4.5,
    reviews: 634,
    image: 'https://picsum.photos/seed/philips-mixer/400/300',
    images: [
      'https://picsum.photos/seed/philips-mixer/800/600',
      'https://picsum.photos/seed/philips-mixer-2/800/600',
    ],
    description:
      'Philips HL7756 750W Mixer Grinder with Turbo technology for faster and better grinding. 3 stainless steel jars for different grinding needs. ProBlend 6 technology ensures smooth grinding. Durable motor with 2-year warranty.',
    features: ['750W Motor', '3 Stainless Steel Jars', 'ProBlend 6 Technology', 'Turbo Function', '2 Year Warranty'],
    inStock: true,
    badge: 'Value Pick',
  },
  {
    id: '10',
    name: 'Morphy Richards 2-Slice Pop-Up Toaster',
    category: 'kitchen',
    price: 2199,
    originalPrice: 2799,
    rating: 4.3,
    reviews: 287,
    image: 'https://picsum.photos/seed/morphy-toaster/400/300',
    images: [
      'https://picsum.photos/seed/morphy-toaster/800/600',
      'https://picsum.photos/seed/morphy-toaster-2/800/600',
    ],
    description:
      'Morphy Richards 2-Slice Pop-Up Toaster with 7 browning settings for your perfect toast every time. Cancel function stops toasting immediately. Removable crumb tray for easy cleaning. Reheat function warms previously toasted bread.',
    features: ['7 Browning Settings', 'Cancel Function', 'Reheat & Defrost', 'Removable Crumb Tray', 'Cord Storage'],
    inStock: true,
    badge: null,
  },
  {
    id: '11',
    name: 'Nescafe Dolce Gusto Coffee Maker',
    category: 'kitchen',
    price: 9999,
    originalPrice: 12999,
    rating: 4.6,
    reviews: 198,
    image: 'https://picsum.photos/seed/nescafe-coffee/400/300',
    images: [
      'https://picsum.photos/seed/nescafe-coffee/800/600',
      'https://picsum.photos/seed/nescafe-coffee-2/800/600',
    ],
    description:
      'Nescafe Dolce Gusto Coffee Maker with 15 bar pressure pump for café-quality drinks at home. Compatible with 30+ beverages including espresso, cappuccino, latte, and more. Simple pod system for easy use and cleaning. Energy-saving auto-off feature.',
    features: ['15 Bar Pressure', '30+ Beverage Options', 'Pod System', '0.8L Water Tank', 'Auto-Off Function'],
    inStock: true,
    badge: 'Hot Deal',
  },
  {
    id: '12',
    name: 'Prestige Iris 750W Induction Cooktop',
    category: 'kitchen',
    price: 1999,
    originalPrice: 2799,
    rating: 4.1,
    reviews: 892,
    image: 'https://picsum.photos/seed/prestige-induction/400/300',
    images: [
      'https://picsum.photos/seed/prestige-induction/800/600',
      'https://picsum.photos/seed/prestige-induction-2/800/600',
    ],
    description:
      'Prestige Iris 750W Induction Cooktop with feather touch controls for ease of use. Sensor touch panel with 7 preset cooking menus. Auto-off and overheating protection for safety. Crystal glass plate for easy cleaning and durability.',
    features: ['750W Power', '7 Preset Menus', 'Sensor Touch Panel', 'Auto-Off Safety', 'Crystal Glass Plate'],
    inStock: true,
    badge: 'Budget Pick',
  },
  {
    id: '13',
    name: 'OnePlus 12 5G (512GB, Flowy Emerald)',
    category: 'electronics',
    price: 69999,
    originalPrice: 74999,
    rating: 4.6,
    reviews: 341,
    image: 'https://picsum.photos/seed/oneplus12/400/300',
    images: [
      'https://picsum.photos/seed/oneplus12/800/600',
      'https://picsum.photos/seed/oneplus12-2/800/600',
    ],
    description:
      'OnePlus 12 5G with Snapdragon 8 Gen 3 processor, 512GB storage, and Hasselblad camera system. Features a 6.82" AMOLED display with 120Hz refresh rate, 5400mAh battery with 100W SUPERVOOC charging.',
    features: ['Snapdragon 8 Gen 3', '512GB Storage', 'Hasselblad Camera', '100W Fast Charging', '5400mAh Battery'],
    inStock: true,
    badge: 'New Arrival',
  },
  {
    id: '14',
    name: 'IFB 6kg Fully Automatic Top Load Washer',
    category: 'home-appliances',
    price: 18990,
    originalPrice: 22990,
    rating: 4.0,
    reviews: 156,
    image: 'https://picsum.photos/seed/ifb-washer/400/300',
    images: [
      'https://picsum.photos/seed/ifb-washer/800/600',
      'https://picsum.photos/seed/ifb-washer-2/800/600',
    ],
    description:
      'IFB 6kg Fully Automatic Top Load Washing Machine with Aqua Energie device that treats hard water for better wash quality. 3D Wash System ensures thorough cleaning. Tub Clean program keeps the machine hygienic.',
    features: ['6kg Capacity', 'Aqua Energie', '3D Wash System', 'Tub Clean', 'Express Wash'],
    inStock: true,
    badge: 'Sale',
  },
  {
    id: '15',
    name: 'Butterfly Smart 750W Hand Blender',
    category: 'kitchen',
    price: 1349,
    originalPrice: 1799,
    rating: 4.2,
    reviews: 423,
    image: 'https://picsum.photos/seed/butterfly-blender/400/300',
    images: [
      'https://picsum.photos/seed/butterfly-blender/800/600',
      'https://picsum.photos/seed/butterfly-blender-2/800/600',
    ],
    description:
      'Butterfly Smart 750W Hand Blender for making smoothies, soups, and sauces directly in the pot or bowl. Stainless steel blending shaft. 2 speed settings for different consistency needs. Detachable for easy cleaning.',
    features: ['750W Motor', 'Stainless Steel Shaft', '2 Speed Settings', 'Detachable Design', 'Easy Clean'],
    inStock: true,
    badge: null,
  },
];

export const getFeaturedProducts = () => products.slice(0, 8);

export const getProductById = (id) => products.find((p) => p.id === id);

export const getProductsByCategory = (category) =>
  category === 'all' ? products : products.filter((p) => p.category === category);

export const getRelatedProducts = (id, category) =>
  products.filter((p) => p.category === category && p.id !== id).slice(0, 4);

export const formatPrice = (price) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price);
