const products = [
  {
    id: 1,
    title: "Zenith ANC Headphones",
    category: "audio",
    price: 299.99,
    rating: 4.8,
    reviewsCount: 142,
    image: "assets/images/headphones.png",
    description: "Experience absolute acoustics with hybrid active noise-canceling technology, spatial audio, and premium memory foam cushions wrapped in breathable mesh fabric.",
    specs: [
      "Up to 40 hours battery life with ANC on",
      "Custom-designed 40mm dynamic drivers",
      "Bluetooth 5.2 and wired connection support",
      "Weight: 260g | Foldable travel design"
    ]
  },
  {
    id: 2,
    title: "Nova Mechanical Keyboard",
    category: "keyboards",
    price: 189.99,
    rating: 4.9,
    reviewsCount: 88,
    image: "assets/images/keyboard.png",
    description: "A compact 75% layout mechanical keyboard with hot-swappable tactile switches, frosted polycarbonate construction, and fully customizable per-key RGB backlighting.",
    specs: [
      "Gateron Custom Tactile Switches",
      "PBT double-shot keycaps in cherry profile",
      "Wired USB-C and 2.4Ghz wireless modes",
      "Plate-mount stabilizers pre-lubed"
    ]
  },
  {
    id: 3,
    title: "Horizon Curved Display",
    category: "displays",
    price: 549.99,
    rating: 4.7,
    reviewsCount: 65,
    image: "assets/images/monitor.png",
    description: "Immerse yourself in work or gaming with a 34-inch ultrawide curved monitor featuring a crisp WQHD resolution, high contrast panel, and seamless 144Hz refresh rate.",
    specs: [
      "34\" WQHD (3440 x 1440) 1500R Curved VA Panel",
      "99% sRGB color gamut coverage",
      "Inputs: 2x HDMI 2.0, 2x DisplayPort 1.4",
      "Height, tilt, and swivel adjustable aluminum stand"
    ]
  },
  {
    id: 4,
    title: "Apex Wireless Mouse",
    category: "mice",
    price: 99.99,
    rating: 4.6,
    reviewsCount: 104,
    image: "assets/images/mouse.png",
    description: "An ergonomic ultra-lightweight mouse with high-precision optical sensor tracking, zero latency wireless performance, and customizable side buttons.",
    specs: [
      "PixArt 26K DPI optical sensor",
      "Extremely light at only 63 grams",
      "Up to 80 hours continuous usage per charge",
      "Omron switches rated for 70M clicks"
    ]
  },
  {
    id: 5,
    title: "Aura RGB Desk Pad",
    category: "desk-accessories",
    price: 49.99,
    rating: 4.5,
    reviewsCount: 215,
    image: "assets/images/deskpad.png",
    description: "Elevate your desktop aesthetic with a micro-woven felt desk mat that offers optimal mouse tracking and elegant ambient edge lighting.",
    specs: [
      "Dimensions: 900mm x 400mm x 4mm",
      "Spill-resistant and easy-to-clean coating",
      "Non-slip natural rubber base grid",
      "USB-C powered RGB edge with color cycles"
    ]
  },
  {
    id: 6,
    title: "Lumina LED Desk Lamp",
    category: "desk-accessories",
    price: 129.99,
    rating: 4.8,
    reviewsCount: 76,
    image: "assets/images/lamp.png",
    description: "A smart adjustable LED desk lamp with auto-dimming ambient brightness sensors, color temperature tuning (2700K - 6500K), and an integrated 15W Qi wireless charging stand.",
    specs: [
      "Brushed aluminum and brass modern design",
      "High color rendering index (CRI > 95)",
      "Touch control bar with stepless dimming",
      "USB-A output port for accessory charging"
    ]
  }
];

// Export standard ES module and fallback to global namespace if not supported
if (typeof module !== 'undefined' && module.exports) {
  module.exports = products;
} else {
  window.products = products;
}
