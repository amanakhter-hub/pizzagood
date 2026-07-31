"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { 
  ShoppingCart, Phone, MapPin, Star, Clock, 
  Menu as MenuIcon, X, Plus, Minus, Trash2, 
  ChevronRight, ArrowRight, CheckCircle2, Instagram, Facebook, Twitter, Pizza
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// --- DATA EXTRACTED FROM UPLOADED MENU IMAGES ---
type Size = 'S' | 'M' | 'L' | 'Regular';
type PriceMap = Partial<Record<Size, number>>;

interface MenuItem {
  id: string;
  category: string;
  subCategory?: string;
  name: string;
  prices: PriceMap;
  description?: string;
  image: string;
  veg: boolean;
}

const MENU_DATA: MenuItem[] = [
  // SIMPLY VEG
  { id: "p1", category: "Pizza", subCategory: "Simply Veg", name: "Cheese & Tomato", prices: { S: 130, M: 260, L: 390 }, image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=800&q=80", veg: true },
  { id: "p2", category: "Pizza", subCategory: "Simply Veg", name: "Cheese & Corn", prices: { S: 130, M: 260, L: 390 }, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=80", veg: true },
  { id: "p3", category: "Pizza", subCategory: "Simply Veg", name: "Cheese & Onion", prices: { S: 130, M: 260, L: 390 }, image: "https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?w=800&q=80", veg: true },
  { id: "p4", category: "Pizza", subCategory: "Simply Veg", name: "Cheese & Capsicum", prices: { S: 130, M: 260, L: 390 }, image: "https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=800&q=80", veg: true },
  
  // VEG DELIGHT
  { id: "p5", category: "Pizza", subCategory: "Veg Delight", name: "Double Cheese Margherita", description: "Loaded with Extra Cheese", prices: { S: 170, M: 299, L: 520 }, image: "https://images.unsplash.com/photo-1573821663912-569905455b1c?w=800&q=80", veg: true },
  { id: "p6", category: "Pizza", subCategory: "Veg Delight", name: "Spicy Cheesy Goodness", description: "Onion, Capsicum, Jalapeno, Red Pepper", prices: { S: 170, M: 299, L: 520 }, image: "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=800&q=80", veg: true },
  { id: "p7", category: "Pizza", subCategory: "Veg Delight", name: "Cheese & Black Olive", description: "Loaded with extra cheese", prices: { S: 170, M: 299, L: 520 }, image: "https://images.unsplash.com/photo-1528137871618-79d2761e3fd5?w=800&q=80", veg: true },
  
  // VEG TREAT
  { id: "p8", category: "Pizza", subCategory: "Veg Treat", name: "Country Feast", description: "Onion, Capsicum & Tomato", prices: { S: 210, M: 338, L: 600 }, image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&q=80", veg: true },
  { id: "p9", category: "Pizza", subCategory: "Veg Treat", name: "Mexican Pizza", description: "Onion, Capsicum, Tomato & Jalapeno", prices: { S: 210, M: 338, L: 600 }, image: "https://images.unsplash.com/photo-1590947132387-155cc02f3212?w=800&q=80", veg: true },
  { id: "p10", category: "Pizza", subCategory: "Veg Treat", name: "Spicy Tango Pizza", description: "Golden Corn, Jalapeno & Red Paprika", prices: { S: 210, M: 338, L: 600 }, image: "https://images.unsplash.com/photo-1605478371310-a9f1e96b4ff4?w=800&q=80", veg: true },
  
  // VEG SPECIAL
  { id: "p11", category: "Pizza", subCategory: "Veg Special", name: "Spicy Paneer", description: "Paneer, Red Paprika & Capsicum", prices: { S: 180, M: 380, L: 480 }, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=80", veg: true },
  { id: "p12", category: "Pizza", subCategory: "Veg Special", name: "Farm Goodness", description: "Onion, Capsicum, Sweet Corn Tomato & Mushroom", prices: { S: 180, M: 380, L: 480 }, image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=800&q=80", veg: true },
  { id: "p13", category: "Pizza", subCategory: "Veg Special", name: "Veggie Paneer", description: "Black Olives, Paneer, Jalapeno, Red Paprika & Capsicum", prices: { S: 180, M: 380, L: 480 }, image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&q=80", veg: true },
  { id: "p14", category: "Pizza", subCategory: "Veg Special", name: "Veggie Lover", description: "Onion, Capsicum, Paneer, Golden Corn & Mushroom", prices: { S: 180, M: 380, L: 480 }, image: "https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?w=800&q=80", veg: true },
  
  // VEG FEAST
  { id: "p15", category: "Pizza", subCategory: "Veg Feast", name: "Paneer Cheesy Lover", description: "Loaded with Double Cheese & Double Paneer", prices: { S: 310, M: 570, L: 700 }, image: "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=800&q=80", veg: true },
  { id: "p16", category: "Pizza", subCategory: "Veg Feast", name: "Paneer Makhni Flavor", description: "Corn, Jalapeno, Double Paneer, Capsicum, Olive", prices: { S: 310, M: 570, L: 700 }, image: "https://images.unsplash.com/photo-1573821663912-569905455b1c?w=800&q=80", veg: true },
  { id: "p17", category: "Pizza", subCategory: "Veg Feast", name: "Veg Special", description: "Onion, Tomato, Green Chilli, Yellow Capsicum, Red Paprika, Mushroom, Jalapeno, Double Paneer & Corn", prices: { S: 310, M: 570, L: 700 }, image: "https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=800&q=80", veg: true },
  { id: "p18", category: "Pizza", subCategory: "Veg Feast", name: "Veggie Goodness Pizza", description: "Onion, Capsicum, Tomato, Jalapeno, Paneer Red Pepper, Golden Corn, Olives & Mushroom", prices: { S: 310, M: 570, L: 700 }, image: "https://images.unsplash.com/photo-1528137871618-79d2761e3fd5?w=800&q=80", veg: true },
  
  // DOUBLE TOPPING
  { id: "dt1", category: "Pizza", subCategory: "Double Topping", name: "Onion + Capsicum", prices: { Regular: 100 }, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=80", veg: true },
  { id: "dt2", category: "Pizza", subCategory: "Double Topping", name: "Tomato + Corn", prices: { Regular: 105 }, image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=800&q=80", veg: true },
  { id: "dt3", category: "Pizza", subCategory: "Double Topping", name: "Jalapeno + Onion", prices: { Regular: 110 }, image: "https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?w=800&q=80", veg: true },
  { id: "dt4", category: "Pizza", subCategory: "Double Topping", name: "Onion + Paneer", prices: { Regular: 130 }, image: "https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=800&q=80", veg: true },

  // BURGERS
  { id: "b1", category: "Burger", name: "Cheese Burger", prices: { Regular: 70 }, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80", veg: true },
  { id: "b2", category: "Burger", name: "Paneer Burger", prices: { Regular: 105 }, image: "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=800&q=80", veg: true },
  { id: "b3", category: "Burger", name: "More Veggie Burger", prices: { Regular: 120 }, image: "https://images.unsplash.com/photo-1550547660-d9450f859349?w=800&q=80", veg: true },
  { id: "b4", category: "Burger", name: "Cheese Slice Add-on", prices: { Regular: 30 }, image: "https://images.unsplash.com/photo-1615719413546-198b25453f85?w=800&q=80", veg: true },

  // PASTA
  { id: "pa1", category: "Pasta", name: "Red Sauce Pasta", prices: { Regular: 130 }, image: "https://images.unsplash.com/photo-1621996311239-539bb4eb41f7?w=800&q=80", veg: true },
  { id: "pa2", category: "Pasta", name: "White Sauce Pasta", prices: { Regular: 130 }, image: "https://images.unsplash.com/photo-1645112411341-6c4fd023714a?w=800&q=80", veg: true },
  { id: "pa3", category: "Pasta", name: "Mix Sauce Pasta", prices: { Regular: 130 }, image: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=800&q=80", veg: true },
  { id: "pa4", category: "Pasta", name: "Achari Pasta", prices: { Regular: 155 }, image: "https://images.unsplash.com/photo-1621996311239-539bb4eb41f7?w=800&q=80", veg: true },
  { id: "pa5", category: "Pasta", name: "Paneer Makhani Pasta", prices: { Regular: 155 }, image: "https://images.unsplash.com/photo-1645112411341-6c4fd023714a?w=800&q=80", veg: true },

  // GARLIC BREAD
  { id: "gb1", category: "Garlic Bread", name: "Garlic Bread", prices: { Regular: 105 }, image: "https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?w=800&q=80", veg: true },
  { id: "gb2", category: "Garlic Bread", name: "Stuffed Garlic Bread", prices: { Regular: 130 }, image: "https://images.unsplash.com/photo-1619531040576-6819ff48c084?w=800&q=80", veg: true },
  { id: "gb3", category: "Garlic Bread", name: "Calzone Pocket", prices: { Regular: 130 }, image: "https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?w=800&q=80", veg: true },
  { id: "gb4", category: "Garlic Bread", name: "Achari Stuffed", prices: { Regular: 200 }, image: "https://images.unsplash.com/photo-1619531040576-6819ff48c084?w=800&q=80", veg: true },
  { id: "gb5", category: "Garlic Bread", name: "Paneer Makhani Stuffed", prices: { Regular: 210 }, image: "https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?w=800&q=80", veg: true },

  // DIPS
  { id: "d1", category: "Dips", name: "Cheese Dip", prices: { Regular: 25 }, image: "https://images.unsplash.com/photo-1599599811400-f9252c809181?w=800&q=80", veg: true },
  { id: "d2", category: "Dips", name: "Jalapeno Dip", prices: { Regular: 25 }, image: "https://images.unsplash.com/photo-1599599811400-f9252c809181?w=800&q=80", veg: true },
  { id: "d3", category: "Dips", name: "Peri-Peri Dip", prices: { Regular: 25 }, image: "https://images.unsplash.com/photo-1599599811400-f9252c809181?w=800&q=80", veg: true },
  { id: "d4", category: "Dips", name: "Chipotle Dip", prices: { Regular: 25 }, image: "https://images.unsplash.com/photo-1599599811400-f9252c809181?w=800&q=80", veg: true },

  // DESSERT
  { id: "de1", category: "Dessert", name: "Chocolava Cake", prices: { Regular: 110 }, image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=800&q=80", veg: true },

  // COMBOS
  { id: "c1", category: "Combos", name: "Combo-1", description: "2 Any Medium Pizza + Chocolava Cake + Cold Drinks 750ml", prices: { Regular: 680 }, image: "https://images.unsplash.com/photo-1611077755319-3540c49cc3a3?w=800&q=80", veg: true },
  { id: "c2", category: "Combos", name: "Combo-2", description: "2 Any Large Pizza + Stuffed Garlic Bread + Chocolava Cake + Cold Drinks 750ml", prices: { Regular: 880 }, image: "https://images.unsplash.com/photo-1611077755319-3540c49cc3a3?w=800&q=80", veg: true },
  { id: "fo1", category: "Combos", name: "Family Offer", description: "4 Pizza Double Topping (Save ₹60)", prices: { Regular: 364 }, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=80", veg: true }
];

const CATEGORIES = ["Pizza", "Burger", "Pasta", "Garlic Bread", "Dips", "Dessert", "Combos"];

// --- TYPES & INTERFACES ---
interface CartItem {
  id: string;
  name: string;
  size: Size;
  price: number;
  quantity: number;
  image: string;
  veg: boolean;
}

interface UserDetails {
  name: string;
  phone: string;
  whatsapp: string;
  address: string;
}

// --- MAIN APPLICATION COMPONENT ---
export default function GoodnessPizzaApp() {
  const [activeCategory, setActiveCategory] = useState<string>("Pizza");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const [userDetails, setUserDetails] = useState<UserDetails>({
    name: '',
    phone: '',
    whatsapp: '',
    address: ''
  });

  const cartTotal = useMemo(() => {
    return cart.reduce((total, item) => total + item.price * item.quantity, 0);
  }, [cart]);

  const cartItemCount = useMemo(() => {
    return cart.reduce((count, item) => count + item.quantity, 0);
  }, [cart]);

  const filteredMenu = useMemo(() => {
    return MENU_DATA.filter(item => item.category === activeCategory);
  }, [activeCategory]);

  const addToCart = (item: MenuItem, size: Size, price: number) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id && i.size === size);
      if (existing) {
        return prev.map(i => i.id === item.id && i.size === size ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { id: item.id, name: item.name, size, price, quantity: 1, image: item.image, veg: item.veg }];
    });
  };

  const updateQuantity = (id: string, size: Size, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id && item.size === size) {
        return { ...item, quantity: item.quantity + delta };
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const removeItem = (id: string, size: Size) => {
    setCart(prev => prev.filter(item => !(item.id === id && item.size === size)));
  };

  const handleOrderWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (cart.length === 0) {
      alert("Your cart is empty!");
      return;
    }

    const businessNumber = "919876543210"; // Replace with actual business WhatsApp number
    let message = `*Hello Goodness Pizza,*\n\nI want to place an order.\n\n*Order Details:*\n`;
    
    cart.forEach(item => {
      const sizeStr = item.size !== 'Regular' ? ` (${item.size})` : '';
      message += `🍕 ${item.name}${sizeStr} × ${item.quantity} = ₹${item.price * item.quantity}\n`;
    });
    
    message += `\n*Total: ₹${cartTotal}*\n\n`;
    message += `*Customer Details:*\n`;
    message += `Name: ${userDetails.name}\n`;
    message += `Phone: ${userDetails.phone}\n`;
    message += `WhatsApp: ${userDetails.whatsapp}\n`;
    message += `Address: ${userDetails.address}\n\n`;
    message += `Please confirm my order.`;

    const whatsappUrl = `https://wa.me/${businessNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  // Prevent scroll when cart is open
  useEffect(() => {
    if (isCartOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = 'unset';
  }, [isCartOpen]);

  return (
    <div className="min-h-screen bg-zinc-950 text-slate-100 font-sans selection:bg-red-500 selection:text-white">
      {/* --- NAVBAR --- */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-zinc-950/80 backdrop-blur-lg border-b border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-2 cursor-pointer">
              <div className="w-10 h-10 bg-gradient-to-br from-red-600 to-orange-500 rounded-full flex items-center justify-center shadow-lg shadow-red-500/30">
                <Pizza className="text-white w-6 h-6" />
              </div>
              <span className="font-extrabold text-2xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-red-500 to-orange-400">
                Goodness Pizza
              </span>
            </div>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center space-x-8">
              <a href="#about" className="text-sm font-medium hover:text-red-500 transition-colors">About</a>
              <a href="#menu" className="text-sm font-medium hover:text-red-500 transition-colors">Menu</a>
              <a href="#reviews" className="text-sm font-medium hover:text-red-500 transition-colors">Reviews</a>
              <a href="#franchise" className="text-sm font-medium hover:text-red-500 transition-colors">Franchise</a>
              
              <button 
                onClick={() => setIsCartOpen(true)}
                className="relative p-2 bg-zinc-900 rounded-full hover:bg-zinc-800 transition-colors border border-zinc-800"
              >
                <ShoppingCart className="w-5 h-5 text-orange-400" />
                {cartItemCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-zinc-950">
                    {cartItemCount}
                  </span>
                )}
              </button>
            </div>

            {/* Mobile Menu Toggle */}
            <div className="md:hidden flex items-center gap-4">
              <button onClick={() => setIsCartOpen(true)} className="relative p-2">
                <ShoppingCart className="w-6 h-6 text-orange-400" />
                {cartItemCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    {cartItemCount}
                  </span>
                )}
              </button>
              <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
                {isMobileMenuOpen ? <X className="w-6 h-6 text-white" /> : <MenuIcon className="w-6 h-6 text-white" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Nav Dropdown */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden bg-zinc-900 border-b border-zinc-800 overflow-hidden"
            >
              <div className="px-4 py-4 flex flex-col space-y-4">
                <a href="#about" onClick={() => setIsMobileMenuOpen(false)} className="text-lg font-medium">About</a>
                <a href="#menu" onClick={() => setIsMobileMenuOpen(false)} className="text-lg font-medium">Menu</a>
                <a href="#reviews" onClick={() => setIsMobileMenuOpen(false)} className="text-lg font-medium">Reviews</a>
                <a href="#franchise" onClick={() => setIsMobileMenuOpen(false)} className="text-lg font-medium">Franchise</a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* --- HERO SECTION --- */}
      <section className="relative pt-20 pb-32 lg:pt-32 lg:pb-48 overflow-hidden min-h-[90vh] flex items-center">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1600&q=80" 
            alt="Delicious Pizza Background" 
            className="w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/80 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/50 to-transparent" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
          <div className="max-w-2xl">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 mb-6"
            >
              <Star className="w-4 h-4 fill-current" />
              <span className="text-sm font-semibold tracking-wide uppercase">Authentic Italian Taste</span>
            </motion.div>
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-5xl lg:text-7xl font-extrabold tracking-tight mb-6"
            >
              Slice of <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-400">Heaven</span>, Delivered Hot.
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-lg lg:text-xl text-zinc-400 mb-8 max-w-lg leading-relaxed"
            >
              Experience the true taste of Italy with our handcrafted pizzas, baked to perfection with fresh ingredients and our signature secret sauce.
            </motion.p>
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-4"
            >
              <a href="#menu" className="inline-flex items-center justify-center px-8 py-4 text-base font-bold text-white bg-gradient-to-r from-red-600 to-orange-600 rounded-xl hover:from-red-500 hover:to-orange-500 transition-all shadow-lg shadow-red-600/25 active:scale-95">
                Explore Menu
                <ArrowRight className="ml-2 w-5 h-5" />
              </a>
              <a href="#franchise" className="inline-flex items-center justify-center px-8 py-4 text-base font-bold text-white bg-zinc-800 border border-zinc-700 rounded-xl hover:bg-zinc-700 transition-all active:scale-95">
                Become a Partner
              </a>
            </motion.div>
          </div>
        </div>
      </section>

      {/* --- ABOUT SECTION --- */}
      <section id="about" className="py-20 bg-zinc-950 border-t border-zinc-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4">Why Choose <span className="text-red-500">Goodness?</span></h2>
            <p className="text-zinc-400 max-w-2xl mx-auto">We don't just make pizza; we create experiences. Every slice is a testament to our commitment to quality, freshness, and authentic flavors.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: <Star className="w-8 h-8 text-orange-500" />, title: "Fresh Ingredients", desc: "Farm-fresh vegetables and premium cheese sourced daily." },
              { icon: <Pizza className="w-8 h-8 text-orange-500" />, title: "Italian Taste", desc: "Authentic recipes crafted by experienced Italian chefs." },
              { icon: <Clock className="w-8 h-8 text-orange-500" />, title: "Fast Delivery", desc: "Hot and fresh at your doorstep in under 30 minutes." },
              { icon: <CheckCircle2 className="w-8 h-8 text-orange-500" />, title: "Hygienic Kitchen", desc: "Highest standards of cleanliness and food safety." }
            ].map((feature, idx) => (
              <div key={idx} className="bg-zinc-900/50 p-8 rounded-2xl border border-zinc-800 hover:bg-zinc-900 transition-colors text-center group">
                <div className="w-16 h-16 bg-zinc-950 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                <p className="text-zinc-400 text-sm">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --- MENU / ORDERING SECTION --- */}
      <section id="menu" className="py-20 bg-zinc-950 relative border-t border-zinc-900">
        {/* Glow Effects */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-red-600/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-orange-600/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">Our <span className="text-orange-500">Menu</span></h2>
            <p className="text-zinc-400 max-w-2xl mx-auto">Select your favorites, customize sizes, and order instantly via WhatsApp.</p>
          </div>

          {/* Category Tabs */}
          <div className="flex overflow-x-auto pb-4 mb-10 hide-scrollbar gap-2 justify-start md:justify-center">
            {CATEGORIES.map(category => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`whitespace-nowrap px-6 py-3 rounded-xl font-semibold text-sm transition-all flex-shrink-0 ${
                  activeCategory === category 
                  ? 'bg-gradient-to-r from-red-600 to-orange-600 text-white shadow-lg shadow-red-600/20' 
                  : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-white border border-zinc-800'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Menu Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {filteredMenu.map(item => (
                <MenuItemCard 
                  key={item.id} 
                  item={item} 
                  onAdd={addToCart} 
                />
              ))}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* --- REVIEWS SECTION --- */}
      <section id="reviews" className="py-20 bg-zinc-900 border-t border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Loved by <span className="text-red-500">Thousands</span></h2>
            <p className="text-zinc-400">See what our customers have to say about our food.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { name: "Rahul S.", text: "The Cheese Burst Margherita is absolutely divine! Arrived hot and fresh within 25 minutes. Highly recommended.", rating: 5 },
              { name: "Priya M.", text: "Best pizza in town. The Farm Goodness pizza had incredibly fresh toppings. The garlic bread was perfectly baked too.", rating: 5 },
              { name: "Amit K.", text: "Their Family Combo saved our weekend party. Great value for money and the Chocolava cake was the perfect ending.", rating: 5 }
            ].map((review, i) => (
              <div key={i} className="bg-zinc-950 p-8 rounded-2xl border border-zinc-800">
                <div className="flex gap-1 mb-4 text-orange-500">
                  {[...Array(review.rating)].map((_, j) => <Star key={j} className="w-5 h-5 fill-current" />)}
                </div>
                <p className="text-zinc-300 mb-6 italic">"{review.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-zinc-800 rounded-full flex items-center justify-center font-bold text-white">
                    {review.name.charAt(0)}
                  </div>
                  <span className="font-semibold">{review.name}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --- FRANCHISE SECTION --- */}
      <section id="franchise" className="py-24 bg-gradient-to-br from-red-950 via-zinc-950 to-zinc-950 relative border-t border-zinc-900 overflow-hidden">
        <div className="absolute top-0 right-0 p-32 opacity-10">
          <Pizza className="w-96 h-96 text-orange-500" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">Become a Goodness Pizza <span className="text-orange-500">Franchise Partner</span></h2>
            <p className="text-xl text-zinc-300 mb-10 leading-relaxed">
              Join one of the fastest-growing pizza chains. Low investment, high returns, and full operational support to ensure your success.
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-10">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-orange-500 flex-shrink-0" />
                <div>
                  <h4 className="font-bold text-lg">High ROI</h4>
                  <p className="text-zinc-400 text-sm">Proven business model ensuring quick breakeven.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-orange-500 flex-shrink-0" />
                <div>
                  <h4 className="font-bold text-lg">Complete Training</h4>
                  <p className="text-zinc-400 text-sm">Staff training and continuous operational support.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-orange-500 flex-shrink-0" />
                <div>
                  <h4 className="font-bold text-lg">Marketing Support</h4>
                  <p className="text-zinc-400 text-sm">National and local marketing campaigns.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-orange-500 flex-shrink-0" />
                <div>
                  <h4 className="font-bold text-lg">Supply Chain</h4>
                  <p className="text-zinc-400 text-sm">Consistent supply of raw materials.</p>
                </div>
              </div>
            </div>

            <a 
              href="https://forms.google.com" 
              target="_blank" 
              rel="noreferrer"
              className="inline-flex items-center px-8 py-4 bg-orange-600 text-white font-bold rounded-xl hover:bg-orange-500 transition-colors shadow-lg shadow-orange-600/30"
            >
              Apply for Franchise
              <ChevronRight className="ml-2 w-5 h-5" />
            </a>
          </div>
        </div>
      </section>

      {/* --- FOOTER --- */}
      <footer className="bg-zinc-950 border-t border-zinc-900 pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
            <div>
              <div className="flex items-center gap-2 mb-6">
                <div className="w-8 h-8 bg-gradient-to-br from-red-600 to-orange-500 rounded-full flex items-center justify-center">
                  <Pizza className="text-white w-4 h-4" />
                </div>
                <span className="font-bold text-xl tracking-tight text-white">
                  Goodness Pizza
                </span>
              </div>
              <p className="text-zinc-400 text-sm mb-6">
                Delivering happiness in every slice. Premium quality Italian fast food crafted with love.
              </p>
              <div className="flex gap-4">
                <a href="#" className="w-10 h-10 bg-zinc-900 rounded-full flex items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"><Instagram className="w-5 h-5" /></a>
                <a href="#" className="w-10 h-10 bg-zinc-900 rounded-full flex items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"><Facebook className="w-5 h-5" /></a>
                <a href="#" className="w-10 h-10 bg-zinc-900 rounded-full flex items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"><Twitter className="w-5 h-5" /></a>
              </div>
            </div>
            
            <div>
              <h4 className="font-bold text-lg mb-6">Quick Links</h4>
              <ul className="space-y-3 text-zinc-400 text-sm">
                <li><a href="#about" className="hover:text-red-500 transition-colors">About Us</a></li>
                <li><a href="#menu" className="hover:text-red-500 transition-colors">Our Menu</a></li>
                <li><a href="#reviews" className="hover:text-red-500 transition-colors">Testimonials</a></li>
                <li><a href="#franchise" className="hover:text-red-500 transition-colors">Franchise</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-lg mb-6">Contact Us</h4>
              <ul className="space-y-4 text-zinc-400 text-sm">
                <li className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-orange-500 flex-shrink-0" />
                  <span>123 Pizza Street, Food Avenue, Culinary District, 10001</span>
                </li>
                <li className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-orange-500 flex-shrink-0" />
                  <span>+91 98765 43210</span>
                </li>
                <li className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-orange-500 flex-shrink-0" />
                  <span>Mon - Sun: 11:00 AM - 11:00 PM</span>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-lg mb-6">Location</h4>
              <div className="w-full h-40 bg-zinc-900 rounded-xl overflow-hidden border border-zinc-800 relative group">
                <iframe 
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3151.83543450937!2d144.9537353153166!3d-37.816279742021665!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x6ad65d4c2b349649%3A0xb6899234e561db11!2sEnvato!5e0!3m2!1sen!2sin!4v1628151240399!5m2!1sen!2sin" 
                  width="100%" 
                  height="100%" 
                  style={{ border: 0, filter: 'invert(90%) hue-rotate(180deg) grayscale(80%)' }} 
                  loading="lazy"
                ></iframe>
                <div className="absolute inset-0 bg-zinc-950/20 group-hover:bg-transparent transition-colors pointer-events-none" />
              </div>
            </div>
          </div>
          
          <div className="pt-8 border-t border-zinc-900 text-center flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-zinc-500 text-sm">© 2026 Goodness Pizza. All rights reserved.</p>
            <div className="flex gap-4 text-zinc-500 text-sm">
              <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-white transition-colors">Terms & Conditions</a>
            </div>
          </div>
        </div>
      </footer>

      {/* --- CART DRAWER --- */}
      <AnimatePresence>
        {isCartOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
              className="fixed inset-0 bg-zinc-950/80 backdrop-blur-sm z-[60]"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-zinc-900 border-l border-zinc-800 z-[70] flex flex-col shadow-2xl"
            >
              <div className="flex justify-between items-center p-6 border-b border-zinc-800">
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <ShoppingCart className="w-5 h-5 text-orange-500" />
                  Your Order
                </h3>
                <button onClick={() => setIsCartOpen(false)} className="p-2 bg-zinc-800 rounded-full hover:bg-zinc-700 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
                {cart.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-zinc-500 space-y-4">
                    <ShoppingCart className="w-16 h-16 opacity-20" />
                    <p>Your cart is empty.</p>
                    <button 
                      onClick={() => setIsCartOpen(false)}
                      className="px-6 py-2 bg-zinc-800 text-white rounded-lg hover:bg-zinc-700"
                    >
                      Browse Menu
                    </button>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Cart Items */}
                    <div className="space-y-4">
                      {cart.map((item) => (
                        <div key={`${item.id}-${item.size}`} className="flex gap-4 bg-zinc-950/50 p-3 rounded-xl border border-zinc-800/50">
                          <img src={item.image} alt={item.name} className="w-20 h-20 rounded-lg object-cover" />
                          <div className="flex-1 flex flex-col justify-between">
                            <div>
                              <div className="flex justify-between items-start">
                                <h4 className="font-semibold text-sm leading-tight text-white pr-2">{item.name}</h4>
                                <button onClick={() => removeItem(item.id, item.size)} className="text-zinc-500 hover:text-red-500">
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                              {item.size !== 'Regular' && (
                                <p className="text-xs text-zinc-400 mt-1">Size: {item.size}</p>
                              )}
                              <p className="text-orange-400 font-bold text-sm mt-1">₹{item.price * item.quantity}</p>
                            </div>
                            
                            <div className="flex items-center gap-3 mt-2">
                              <button 
                                onClick={() => updateQuantity(item.id, item.size, -1)}
                                className="w-7 h-7 bg-zinc-800 rounded flex items-center justify-center hover:bg-zinc-700"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="text-sm font-medium w-4 text-center">{item.quantity}</span>
                              <button 
                                onClick={() => updateQuantity(item.id, item.size, 1)}
                                className="w-7 h-7 bg-zinc-800 rounded flex items-center justify-center hover:bg-zinc-700"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="border-t border-zinc-800 pt-4 space-y-2">
                      <div className="flex justify-between text-zinc-400 text-sm">
                        <span>Subtotal</span>
                        <span>₹{cartTotal}</span>
                      </div>
                      <div className="flex justify-between font-bold text-lg text-white pt-2 border-t border-zinc-800">
                        <span>Grand Total</span>
                        <span className="text-orange-500">₹{cartTotal}</span>
                      </div>
                    </div>

                    {/* Checkout Form */}
                    <form id="checkout-form" onSubmit={handleOrderWhatsApp} className="bg-zinc-950 p-5 rounded-xl border border-zinc-800 space-y-4">
                      <h4 className="font-semibold mb-2">Delivery Details</h4>
                      <input 
                        type="text" 
                        placeholder="Full Name" 
                        value={userDetails.name}
                        onChange={e => setUserDetails({...userDetails, name: e.target.value})}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-red-500 transition-colors"
                        required
                      />
                      <div className="grid grid-cols-2 gap-3">
                        <input 
                          type="tel" 
                          placeholder="Mobile Number" 
                          value={userDetails.phone}
                          onChange={e => setUserDetails({...userDetails, phone: e.target.value})}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-red-500 transition-colors"
                          required
                        />
                        <input 
                          type="tel" 
                          placeholder="WhatsApp No." 
                          value={userDetails.whatsapp}
                          onChange={e => setUserDetails({...userDetails, whatsapp: e.target.value})}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-red-500 transition-colors"
                          required
                        />
                      </div>
                      <textarea 
                        placeholder="Complete Delivery Address" 
                        rows={3}
                        value={userDetails.address}
                        onChange={e => setUserDetails({...userDetails, address: e.target.value})}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-red-500 transition-colors resize-none"
                        required
                      ></textarea>
                    </form>
                  </div>
                )}
              </div>

              {/* Footer Actions */}
              <div className="p-6 border-t border-zinc-800 bg-zinc-900">
                <button 
                  type="submit"
                  form="checkout-form"
                  disabled={cart.length === 0 || !userDetails.name || !userDetails.phone || !userDetails.whatsapp || !userDetails.address}
                  className="w-full py-4 rounded-xl font-bold text-white bg-[#25D366] hover:bg-[#20bd5a] transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <img src="https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg" alt="WhatsApp" className="w-6 h-6" />
                  Order on WhatsApp
                </button>
                <p className="text-center text-xs text-zinc-500 mt-3">
                  Payments will be collected upon delivery.
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- SUB-COMPONENTS ---

function MenuItemCard({ item, onAdd }: { item: MenuItem, onAdd: (item: MenuItem, size: Size, price: number) => void }) {
  // Determine if it's a multi-size item or regular
  const hasMultipleSizes = item.prices.S !== undefined || item.prices.M !== undefined || item.prices.L !== undefined;
  
  // State for selected size in the card
  const [selectedSize, setSelectedSize] = useState<Size>(
    hasMultipleSizes ? (item.prices.M !== undefined ? 'M' : 'S') : 'Regular'
  );

  const currentPrice = item.prices[selectedSize] || 0;

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.2 }}
      className="bg-zinc-900 rounded-2xl overflow-hidden border border-zinc-800 hover:border-zinc-700 transition-all group flex flex-col h-full"
    >
      <div className="relative h-48 overflow-hidden bg-zinc-800">
        <img 
          src={item.image} 
          alt={item.name} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute top-3 left-3 flex gap-2">
          {item.veg && (
             <div className="w-5 h-5 bg-white rounded flex items-center justify-center shadow-sm">
                <div className="w-2.5 h-2.5 bg-green-600 rounded-full"></div>
             </div>
          )}
        </div>
        {item.subCategory && (
          <div className="absolute top-3 right-3 bg-zinc-950/80 backdrop-blur text-xs font-semibold px-2 py-1 rounded text-orange-400 border border-zinc-800">
            {item.subCategory}
          </div>
        )}
      </div>

      <div className="p-5 flex flex-col flex-1">
        <div className="flex-1">
          <h3 className="text-lg font-bold text-white leading-tight mb-1">{item.name}</h3>
          {item.description && (
            <p className="text-zinc-400 text-xs line-clamp-2 mt-2 leading-relaxed">
              {item.description}
            </p>
          )}
        </div>

        <div className="mt-4 pt-4 border-t border-zinc-800/50">
          {hasMultipleSizes && (
            <div className="flex gap-2 mb-4 bg-zinc-950 p-1 rounded-lg w-max">
              {(['S', 'M', 'L'] as Size[]).map(size => (
                item.prices[size] !== undefined && (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`px-3 py-1 rounded-md text-xs font-bold transition-colors ${
                      selectedSize === size 
                      ? 'bg-zinc-800 text-white' 
                      : 'text-zinc-500 hover:text-white'
                    }`}
                  >
                    {size}
                  </button>
                )
              ))}
            </div>
          )}

          <div className="flex justify-between items-center">
            <div className="text-xl font-extrabold text-white">
              <span className="text-sm font-normal text-zinc-500 mr-1">₹</span>
              {currentPrice}
            </div>
            <button 
              onClick={() => onAdd(item, selectedSize, currentPrice)}
              className="bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white border border-red-600/30 px-4 py-2 rounded-lg font-bold text-sm transition-all flex items-center gap-2 active:scale-95"
            >
              <Plus className="w-4 h-4" />
              Add
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}