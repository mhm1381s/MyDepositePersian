window.tailwind = window.tailwind || {};
window.tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50:'#eff6ff',
          100:'#dbeafe',
          200:'#bfdbfe',
          300:'#93c5fd',
          400:'#60a5fa',
          500:'#3b82f6',
          600:'#2563eb',
          700:'#1d4ed8',
          800:'#1e40af',
          900:'#1e3a8a'
        },
        success:'#10b981',
        warning:'#f59e0b',
        danger:'#ef4444'
      },
      boxShadow:{
        soft:'0 4px 14px rgba(15,23,42,0.12)'
      },
      borderRadius:{
        xl:'1rem',
        '2xl':'1.5rem'
      }
    }
  }
};
