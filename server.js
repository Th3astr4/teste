const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

// Enable JSON middleware for parsing request bodies
app.use(express.json());

// Serve static assets from 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

// Sample product database
const products = [
  {
    id: 1,
    name: "Aether Soundscape Pro",
    category: "Audio",
    price: 349.00,
    rating: 4.9,
    reviews: 142,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80",
    description: "Experience sound in its purest form. The Soundscape Pro features industry-leading hybrid Active Noise Cancellation (ANC), 40mm custom-tuned drivers, spatial audio tracking, and ultra-soft memory foam earcups wrapped in premium leather.",
    specs: {
      "Battery Life": "Up to 45 hours (35 hours with ANC)",
      "Connectivity": "Bluetooth 5.3 & Ultra-Low Latency Wireless",
      "Drivers": "40mm Bio-Cellulose Dynamic Drivers",
      "Weight": "270g",
      "Noise Cancellation": "Hybrid Active Noise Cancellation (up to 42dB)"
    },
    inStock: 12
  },
  {
    id: 2,
    name: "Nova Smart Ring",
    category: "Wearables",
    price: 299.00,
    rating: 4.8,
    reviews: 98,
    image: "https://images.unsplash.com/photo-1613141411244-0e4ac259d217?auto=format&fit=crop&w=600&q=80",
    description: "The ultimate wellness and activity tracker, seamlessly integrated into a sleek titanium ring. Monitors heart rate variability (HRV), skin temperature, sleep cycles, and daily activity levels without a bulky screen.",
    specs: {
      "Material": "Medical-Grade Titanium (PVD Coated)",
      "Battery Life": "Up to 7 days on a single charge",
      "Water Resistance": "IP68 & 50m Depth Certified",
      "Sensors": "Optical Heart Rate, SpO2, Infrared Temp, Accelerometer",
      "Weight": "Only 4 to 6 grams depending on size"
    },
    inStock: 8
  },
  {
    id: 3,
    name: "Apex Mechanical Keyboard",
    category: "Workspace",
    price: 189.00,
    rating: 4.7,
    reviews: 215,
    image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=600&q=80",
    description: "A typist's dream. A compact 75% mechanical keyboard designed with a premium CNC-milled aluminum housing, gasket mount structure for dampening, custom lubed linear switches, and high-quality dye-sub PBT keycaps.",
    specs: {
      "Layout": "75% compact layout (82 Keys)",
      "Switches": "Aether Linear Silent Switches (Pre-Lubed)",
      "Hot-Swappable": "Yes, 3-pin & 5-pin MX compatible",
      "Connectivity": "USB-C, 2.4GHz Wireless, and Bluetooth 5.1",
      "Backlight": "South-Facing RGB with 18 animations"
    },
    inStock: 15
  },
  {
    id: 4,
    name: "LuminaDesk Bar",
    category: "Workspace",
    price: 129.00,
    rating: 4.6,
    reviews: 84,
    image: "https://images.unsplash.com/photo-1544256718-3bcf237f3974?auto=format&fit=crop&w=600&q=80",
    description: "Say goodbye to screen glare and eye strain. The LuminaDesk monitor light bar projects light forward and down, illuminating your workspace while keeping light off your screen. Features a companion wireless control dial for dimming and color temp adjustments.",
    specs: {
      "Light Source": "Dual-Color High CRI (Ra > 95) LEDs",
      "Color Temp": "2700K - 6500K stepless adjustment",
      "Controller": "2.4GHz wireless control dial (powered by AAA)",
      "Mounting": "Counterweighted clamp fits almost any flat/curved monitor",
      "Material": "Anodized Space Aluminum"
    },
    inStock: 22
  },
  {
    id: 5,
    name: "Horizon Smartwatch",
    category: "Wearables",
    price: 420.00,
    rating: 4.9,
    reviews: 67,
    image: "https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?auto=format&fit=crop&w=600&q=80",
    description: "Engineered for explorers. The Horizon smartwatch features a beautiful high-brightness AMOLED touch display, aerospace-grade titanium frame, multi-band dual-frequency GPS, and offline topographical maps.",
    specs: {
      "Display": "1.43-inch Always-On AMOLED, Sapphire Crystal",
      "Battery Life": "Up to 14 days standard, 36 hours GPS mode",
      "GPS": "Multi-band GNSS with dual-frequency",
      "Health Sensors": "SpO2, Heart Rate, ECG, Barometer, Altimeter",
      "Durability": "MIL-STD-810H Military Standard Shock & Temp Resistant"
    },
    inStock: 5
  },
  {
    id: 6,
    name: "Vapor Ambient Hub",
    category: "Workspace",
    price: 89.00,
    rating: 4.5,
    reviews: 53,
    image: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=600&q=80",
    description: "Optimize your environment for peak focus and relaxation. This beautiful humidifier and essential oil diffuser features quiet ultrasonic technology, dynamic breathing warm light modes, and elegant frosted glass aesthetics.",
    specs: {
      "Capacity": "350ml (Up to 10 hours continuous mist)",
      "Noise Level": "Less than 20dB (whisper quiet)",
      "Light Modes": "Warm breathing, fixed amber, soft pulse, or off",
      "Auto-off": "Yes, automatically shuts off when water is depleted",
      "Dimensions": "120mm x 120mm x 160mm"
    },
    inStock: 19
  }
];

// Endpoint to fetch all products
app.get('/api/products', (req, res) => {
  res.json(products);
});

// Endpoint to fetch single product details
app.get('/api/products/:id', (req, res) => {
  const productId = parseInt(req.params.id);
  const product = products.find(p => p.id === productId);
  if (product) {
    res.json(product);
  } else {
    res.status(404).json({ error: "Product not found" });
  }
});

// Simulated checkout process
app.post('/api/checkout', (req, res) => {
  const { customer, payment, items } = req.body;

  // Basic validation
  if (!customer || !customer.name || !customer.email || !customer.address) {
    return res.status(400).json({ error: "Missing checkout customer information." });
  }
  if (!payment || !payment.cardNumber || !payment.expiry || !payment.cvv) {
    return res.status(400).json({ error: "Missing or incomplete payment details." });
  }
  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "Your shopping cart is empty." });
  }

  // Simulate payment processing
  setTimeout(() => {
    // Generate a random order number
    const orderId = "AE-" + Math.floor(100000 + Math.random() * 900000);
    const totalAmount = items.reduce((sum, item) => sum + (item.price * item.quantity), 0).toFixed(2);
    
    res.json({
      success: true,
      orderId: orderId,
      message: "Order placed successfully!",
      summary: {
        total: totalAmount,
        itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
        shippingAddress: customer.address,
        estimatedDelivery: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', {
          weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
        })
      }
    });
  }, 1000); // Simulate a slight processing network latency
});

// Serve frontend for all other requests
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start listening
app.listen(PORT, () => {
  console.log(`========================================`);
  console.log(`  AETHER PREMIUM E-COMMERCE SERVER RUNNING`);
  console.log(`  Local Access: http://localhost:${PORT}`);
  console.log(`========================================`);
});
