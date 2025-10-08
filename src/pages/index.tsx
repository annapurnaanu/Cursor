import React, { useState } from 'react';
import Link from 'next/link';

export default function Home() {
  const [searchQuery, setSearchQuery] = useState('');

  const products = [
    {
      id: 1,
      name: "MacBook Pro 16-inch",
      price: 2499,
      image: "💻",
      category: "Electronics",
      rating: 4.8,
      reviews: 1247
    },
    {
      id: 2,
      name: "Designer Jeans",
      price: 89,
      image: "👖",
      category: "Fashion",
      rating: 4.6,
      reviews: 892
    },
    {
      id: 3,
      name: "Wireless Headphones",
      price: 199,
      image: "🎧",
      category: "Electronics",
      rating: 4.7,
      reviews: 2156
    },
    {
      id: 4,
      name: "Coffee Maker",
      price: 149,
      image: "☕",
      category: "Home & Kitchen",
      rating: 4.5,
      reviews: 743
    },
    {
      id: 5,
      name: "Running Shoes",
      price: 129,
      image: "👟",
      category: "Sports",
      rating: 4.8,
      reviews: 1204
    },
    {
      id: 6,
      name: "Smartphone",
      price: 699,
      image: "📱",
      category: "Electronics",
      rating: 4.9,
      reviews: 1678
    },
    {
      id: 7,
      name: "Leather Jacket",
      price: 299,
      image: "🧥",
      category: "Fashion",
      rating: 4.7,
      reviews: 456
    },
    {
      id: 8,
      name: "Blender",
      price: 79,
      image: "🥤",
      category: "Home & Kitchen",
      rating: 4.4,
      reviews: 623
    },
    {
      id: 9,
      name: "Yoga Mat",
      price: 39,
      image: "🧘",
      category: "Sports",
      rating: 4.6,
      reviews: 891
    },
    {
      id: 10,
      name: "Laptop Backpack",
      price: 59,
      image: "🎒",
      category: "Accessories",
      rating: 4.5,
      reviews: 567
    },
    {
      id: 11,
      name: "Diamond Ring",
      price: 1299,
      image: "💍",
      category: "Jewelry",
      rating: 4.9,
      reviews: 234
    },
    {
      id: 12,
      name: "Gaming Chair",
      price: 399,
      image: "🪑",
      category: "Furniture",
      rating: 4.7,
      reviews: 445
    }
  ];

  const categories = [
    { name: "Electronics", icon: "💻" },
    { name: "Fashion", icon: "👕" },
    { name: "Home & Kitchen", icon: "🏠" },
    { name: "Sports", icon: "⚽" },
    { name: "Accessories", icon: "🎒" },
    { name: "Jewelry", icon: "💎" },
    { name: "Furniture", icon: "🪑" },
    { name: "Beauty", icon: "💄" }
  ];

  return (
    <div style={{ 
      fontFamily: 'ui-sans-serif, system-ui, Arial', 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 25%, #f093fb 50%, #f5576c 75%, #4facfe 100%)',
      backgroundSize: '400% 400%',
      animation: 'gradientShift 15s ease infinite'
    }}>
      <style jsx>{`
        @keyframes gradientShift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
      `}</style>
      {/* Header */}
      <header style={{ 
        background: 'rgba(255, 255, 255, 0.95)', 
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.2)', 
        padding: '16px 0', 
        position: 'sticky', 
        top: 0, 
        zIndex: 50,
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)'
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <img src="/logo.svg" alt="ShopAll" style={{ width: 40, height: 40 }} />
              <h1 style={{ margin: 0, fontSize: 28, fontWeight: 700, color: '#111827' }}>ShopAll</h1>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ 
                    padding: '8px 16px', 
                    border: '1px solid #d1d5db', 
                    borderRadius: 8, 
                    width: 300,
                    fontSize: 14
                  }}
                />
                <button style={{ 
                  background: '#2563eb', 
                  color: '#fff', 
                  border: 'none', 
                  padding: '8px 16px', 
                  borderRadius: 8, 
                  cursor: 'pointer' 
                }}>
                  Search
                </button>
              </div>
              <button style={{ 
                background: 'none', 
                border: 'none', 
                cursor: 'pointer', 
                padding: 8,
                borderRadius: 8,
                display: 'flex',
                alignItems: 'center',
                gap: 8
              }}>
                🛒 Cart (0)
              </button>
            </div>
          </div>
          
          {/* Navigation */}
          <nav style={{ display: 'flex', gap: 32, alignItems: 'center' }}>
            <Link href="/" style={{ color: '#2563eb', textDecoration: 'none', fontWeight: 600 }}>Home</Link>
            {categories.map(cat => (
              <Link key={cat.name} href="#" style={{ color: '#6b7280', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
                <span>{cat.icon}</span>
                {cat.name}
              </Link>
            ))}
            <Link href="/demo" style={{ color: '#6b7280', textDecoration: 'none', marginLeft: 'auto' }}>
              Customer Support
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section style={{ 
        background: 'linear-gradient(135deg, #ff6b6b 0%, #4ecdc4 25%, #45b7d1 50%, #96ceb4 75%, #feca57 100%)',
        backgroundSize: '300% 300%',
        animation: 'gradientShift 8s ease infinite',
        color: '#fff', 
        padding: '80px 0', 
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden'
      }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px' }}>
          <h2 style={{ fontSize: 56, fontWeight: 700, marginBottom: 16, marginTop: 0 }}>
            Everything You Need, All in One Place
          </h2>
          <p style={{ fontSize: 24, marginBottom: 32, opacity: 0.9, maxWidth: 600, margin: '0 auto 32px' }}>
            From fashion to electronics, home goods to sports gear - shop the best brands at amazing prices
          </p>
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center' }}>
            <button style={{ 
              background: 'linear-gradient(45deg, #ff6b6b, #ee5a24)', 
              color: '#fff', 
              border: 'none', 
              padding: '16px 32px', 
              borderRadius: 25, 
              fontSize: 16, 
              fontWeight: 600, 
              cursor: 'pointer',
              boxShadow: '0 8px 25px rgba(255, 107, 107, 0.3)',
              transition: 'all 0.3s ease',
              animation: 'pulse 2s infinite'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-3px)';
              e.currentTarget.style.boxShadow = '0 12px 35px rgba(255, 107, 107, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 8px 25px rgba(255, 107, 107, 0.3)';
            }}>
              Shop Now
            </button>
            <button style={{ 
              background: 'rgba(255, 255, 255, 0.2)', 
              color: '#fff', 
              border: '2px solid rgba(255, 255, 255, 0.5)', 
              padding: '14px 30px', 
              borderRadius: 25, 
              fontSize: 16, 
              fontWeight: 600, 
              cursor: 'pointer',
              backdropFilter: 'blur(10px)',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.3)';
              e.currentTarget.style.transform = 'translateY(-3px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}>
              View Deals
            </button>
              </div>
          </div>
        </section>

      {/* Categories Section */}
      <section style={{ 
        padding: '60px 0', 
        background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
        position: 'relative'
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px' }}>
          <h3 style={{ 
            fontSize: 32, 
            fontWeight: 700, 
            textAlign: 'center', 
            marginBottom: 40, 
            background: 'linear-gradient(45deg, #667eea, #764ba2)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text'
          }}>
            Shop by Category
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 24 }}>
            {categories.map((cat, index) => {
              const colors = [
                'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)',
                'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
                'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
                'linear-gradient(135deg, #a8caba 0%, #5d4e75 100%)',
                'linear-gradient(135deg, #d299c2 0%, #fef9d7 100%)',
                'linear-gradient(135deg, #89f7fe 0%, #66a6ff 100%)',
                'linear-gradient(135deg, #fdbb2d 0%, #22c1c3 100%)',
                'linear-gradient(135deg, #fa709a 0%, #fee140 100%)'
              ];
              const colorIndex = index % colors.length;
              
                return (
                <div key={cat.name} style={{ 
                  textAlign: 'center', 
                  padding: '24px', 
                  borderRadius: 20, 
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  background: colors[colorIndex],
                  boxShadow: '0 8px 25px rgba(0, 0, 0, 0.1)',
                  animation: 'float 3s ease-in-out infinite',
                  animationDelay: `${index * 0.2}s`
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-8px) scale(1.05)';
                  e.currentTarget.style.boxShadow = '0 15px 35px rgba(0, 0, 0, 0.2)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0) scale(1)';
                  e.currentTarget.style.boxShadow = '0 8px 25px rgba(0, 0, 0, 0.1)';
                }}>
                  <div style={{ fontSize: 48, marginBottom: 12, filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.1))' }}>{cat.icon}</div>
                  <h4 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: '#2d3748' }}>{cat.name}</h4>
                </div>
                );
              })}
                </div>
          </div>
        </section>

      {/* Featured Products */}
      <section style={{ 
        padding: '60px 0', 
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 25%, #f093fb 50%, #f5576c 75%, #4facfe 100%)',
        backgroundSize: '400% 400%',
        animation: 'gradientShift 20s ease infinite'
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px' }}>
          <h3 style={{ 
            fontSize: 32, 
            fontWeight: 700, 
            textAlign: 'center', 
            marginBottom: 40, 
            color: '#fff',
            textShadow: '0 4px 8px rgba(0,0,0,0.3)'
          }}>
            Featured Products
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24 }}>
            {products.map((product, index) => {
              const cardColors = [
                'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
                'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
                'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
                'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
                'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)',
                'linear-gradient(135deg, #a8caba 0%, #5d4e75 100%)',
                'linear-gradient(135deg, #d299c2 0%, #fef9d7 100%)',
                'linear-gradient(135deg, #89f7fe 0%, #66a6ff 100%)',
                'linear-gradient(135deg, #fdbb2d 0%, #22c1c3 100%)'
              ];
              const colorIndex = index % cardColors.length;
              
              return (
                <div key={product.id} style={{ 
                  background: cardColors[colorIndex], 
                  borderRadius: 20, 
                  padding: '20px', 
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  boxShadow: '0 10px 30px rgba(0, 0, 0, 0.2)',
                  animation: 'float 4s ease-in-out infinite',
                  animationDelay: `${index * 0.1}s`
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = '0 20px 40px rgba(0,0,0,0.3)';
                  e.currentTarget.style.transform = 'translateY(-8px) scale(1.02)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.2)';
                  e.currentTarget.style.transform = 'translateY(0) scale(1)';
                }}>
                  <div style={{ fontSize: 80, textAlign: 'center', marginBottom: 16, filter: 'drop-shadow(0 8px 16px rgba(0,0,0,0.2))' }}>{product.image}</div>
                  <div style={{ marginBottom: 8 }}>
                    <span style={{ 
                      background: 'rgba(255, 255, 255, 0.3)', 
                      color: '#fff', 
                      padding: '6px 12px', 
                      borderRadius: 15, 
                      fontSize: 12, 
                      fontWeight: 600,
                      backdropFilter: 'blur(10px)',
                      border: '1px solid rgba(255, 255, 255, 0.2)'
                    }}>
                      {product.category}
                    </span>
                  </div>
                  <h4 style={{ margin: '0 0 8px 0', fontSize: 18, fontWeight: 600, color: '#fff', textShadow: '0 2px 4px rgba(0,0,0,0.3)' }}>
                    {product.name}
                  </h4>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                    <div style={{ display: 'flex', gap: 2 }}>
                      {[...Array(5)].map((_, i) => (
                        <span key={i} style={{ color: i < Math.floor(product.rating) ? '#ffd700' : 'rgba(255, 255, 255, 0.3)', textShadow: '0 1px 2px rgba(0,0,0,0.3)' }}>★</span>
            ))}
          </div>
                    <span style={{ fontSize: 14, color: 'rgba(255, 255, 255, 0.9)', textShadow: '0 1px 2px rgba(0,0,0,0.3)' }}>
                      {product.rating} ({product.reviews} reviews)
                    </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 24, fontWeight: 700, color: '#fff', textShadow: '0 2px 4px rgba(0,0,0,0.3)' }}>
                      ${product.price.toLocaleString()}
                    </span>
                    <button style={{ 
                      background: 'rgba(255, 255, 255, 0.2)', 
                      color: '#fff', 
                      border: '2px solid rgba(255, 255, 255, 0.3)', 
                      padding: '8px 16px', 
                      borderRadius: 20, 
                      cursor: 'pointer',
                      fontWeight: 600,
                      backdropFilter: 'blur(10px)',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.3)';
                      e.currentTarget.style.transform = 'scale(1.05)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)';
                      e.currentTarget.style.transform = 'scale(1)';
                    }}>
                      Add to Cart
                    </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

      {/* GPTBuddy AI Assistant Icon - Fixed Position */}
      <div style={{
        position: 'fixed',
        bottom: 24,
        right: 24,
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 8
      }}>
        {/* GPTBuddy Text */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(10px)',
          padding: '6px 12px',
          borderRadius: 20,
          fontSize: 12,
          fontWeight: 600,
          color: '#1e40af',
          border: '1px solid rgba(30, 64, 175, 0.2)',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
          animation: 'slideIn 0.5s ease-out'
        }}>
          GPTBuddy
            </div>
        
        <Link href="/demo">
          <button style={{
            background: 'linear-gradient(135deg, #60a5fa 0%, #3b82f6 50%, #1d4ed8 100%)',
            color: '#fff',
            border: '3px solid rgba(255, 255, 255, 0.3)',
            borderRadius: '50%',
            width: 70,
            height: 70,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 32,
            boxShadow: '0 8px 25px rgba(59, 130, 246, 0.4)',
            transition: 'all 0.3s ease',
            animation: 'pulse 2s infinite'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.15) rotate(5deg)';
            e.currentTarget.style.boxShadow = '0 12px 35px rgba(59, 130, 246, 0.6)';
            e.currentTarget.style.background = 'linear-gradient(135deg, #93c5fd 0%, #60a5fa 50%, #3b82f6 100%)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1) rotate(0deg)';
            e.currentTarget.style.boxShadow = '0 8px 25px rgba(59, 130, 246, 0.4)';
            e.currentTarget.style.background = 'linear-gradient(135deg, #60a5fa 0%, #3b82f6 50%, #1d4ed8 100%)';
          }}
          title="GPTBuddy AI Assistant">
            🤖
              </button>
        </Link>
      </div>

      {/* Footer */}
      <footer style={{ 
        background: 'linear-gradient(135deg, #2d3748 0%, #4a5568 25%, #718096 50%, #a0aec0 75%, #e2e8f0 100%)',
        color: '#fff', 
        padding: '60px 0',
        position: 'relative'
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 40, marginBottom: 40 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                <img src="/logo.svg" alt="ShopAll" style={{ width: 32, height: 32 }} />
                <h4 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: '#fff' }}>ShopAll</h4>
              </div>
              <p style={{ margin: 0, lineHeight: 1.6 }}>
                Your one-stop destination for everything you need. From fashion and electronics 
                to home goods and sports equipment - quality products, competitive prices, and exceptional customer service.
              </p>
            </div>
            <div>
              <h5 style={{ margin: '0 0 16px 0', fontSize: 16, fontWeight: 600, color: '#fff' }}>Quick Links</h5>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <Link href="#" style={{ color: '#9ca3af', textDecoration: 'none' }}>About Us</Link>
                <Link href="#" style={{ color: '#9ca3af', textDecoration: 'none' }}>Contact</Link>
                <Link href="#" style={{ color: '#9ca3af', textDecoration: 'none' }}>Shipping Info</Link>
                <Link href="#" style={{ color: '#9ca3af', textDecoration: 'none' }}>Returns</Link>
              </div>
            </div>
            <div>
              <h5 style={{ margin: '0 0 16px 0', fontSize: 16, fontWeight: 600, color: '#fff' }}>Customer Service</h5>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <Link href="/demo" style={{ color: '#9ca3af', textDecoration: 'none' }}>Support Center</Link>
                <Link href="#" style={{ color: '#9ca3af', textDecoration: 'none' }}>Track Order</Link>
                <Link href="#" style={{ color: '#9ca3af', textDecoration: 'none' }}>FAQ</Link>
                <Link href="#" style={{ color: '#9ca3af', textDecoration: 'none' }}>Live Chat</Link>
              </div>
        </div>
            <div>
              <h5 style={{ margin: '0 0 16px 0', fontSize: 16, fontWeight: 600, color: '#fff' }}>Stay Connected</h5>
              <p style={{ margin: '0 0 16px 0', fontSize: 14 }}>
                Subscribe to our newsletter for the latest deals and product updates.
              </p>
              <div style={{ display: 'flex', gap: 8 }}>
          <input 
                  type="email" 
                  placeholder="Enter your email" 
                  style={{ 
                    flex: 1, 
                    padding: '8px 12px', 
                    border: '1px solid #374151', 
                    borderRadius: 6, 
                    background: '#1f2937',
                    color: '#fff'
                  }} 
                />
                <button style={{ 
                  background: '#2563eb', 
                  color: '#fff', 
                  border: 'none', 
                  padding: '8px 16px', 
                  borderRadius: 6, 
                  cursor: 'pointer' 
                }}>
                  Subscribe
              </button>
              </div>
            </div>
        </div>
          <div style={{ borderTop: '1px solid #374151', paddingTop: 24, textAlign: 'center' }}>
            <p style={{ margin: 0 }}>&copy; 2024 ShopAll. All rights reserved.</p>
      </div>
        </div>
      </footer>
    </div>
  );
}