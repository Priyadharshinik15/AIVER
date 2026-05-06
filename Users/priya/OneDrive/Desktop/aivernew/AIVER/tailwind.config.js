export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cyber: {
          red:    '#ff2d55',
          amber:  '#ffb800',
          green:  '#00ff88',
          blue:   '#00d4ff',
          purple: '#7c3aed',
          dark:   '#020817',
          panel:  '#060d1f',
          border: '#0f2040',
        }
      },
      boxShadow: {
        neon:        '0 0 20px rgba(0,212,255,0.35), 0 0 60px rgba(0,212,255,0.12)',
        'neon-red':  '0 0 20px rgba(255,45,85,0.5),  0 0 60px rgba(255,45,85,0.2)',
        'neon-green':'0 0 20px rgba(0,255,136,0.4),  0 0 60px rgba(0,255,136,0.15)',
        'neon-amber':'0 0 20px rgba(255,184,0,0.45), 0 0 60px rgba(255,184,0,0.15)',
        glass:       '0 8px 32px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.05)',
        soft:        '0 18px 50px rgba(0,0,0,0.4)',
      },
      backgroundImage: {
        'grid-cyber': `linear-gradient(rgba(0,212,255,0.04) 1px, transparent 1px),
                       linear-gradient(90deg, rgba(0,212,255,0.04) 1px, transparent 1px)`,
      },
      backgroundSize: {
        'grid-cyber': '40px 40px',
      },
      animation: {
        'pulse-slow':    'pulse 3s cubic-bezier(0.4,0,0.6,1) infinite',
        'ping-slow':     'ping 2s cubic-bezier(0,0,0.2,1) infinite',
        'spin-slow':     'spin 8s linear infinite',
        'scan':          'scan 3s linear infinite',
        'flicker':       'flicker 0.15s infinite',
        'shake':         'shake 0.4s ease-in-out infinite',
        'glow-pulse':    'glowPulse 2s ease-in-out infinite',
        'slide-in-top':  'slideInTop 0.4s ease-out',
        'float':         'float 4s ease-in-out infinite',
        'radar':         'radar 4s linear infinite',
        'waveform':      'waveform 1.2s ease-in-out infinite alternate',
      },
      keyframes: {
        scan: {
          '0%':   { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
        flicker: {
          '0%,100%': { opacity: '1' },
          '50%':     { opacity: '0.85' },
        },
        shake: {
          '0%,100%': { transform: 'translateX(0)' },
          '20%':     { transform: 'translateX(-4px)' },
          '40%':     { transform: 'translateX(4px)' },
          '60%':     { transform: 'translateX(-3px)' },
          '80%':     { transform: 'translateX(3px)' },
        },
        glowPulse: {
          '0%,100%': { boxShadow: '0 0 10px rgba(255,45,85,0.4)' },
          '50%':     { boxShadow: '0 0 40px rgba(255,45,85,0.9), 0 0 80px rgba(255,45,85,0.4)' },
        },
        slideInTop: {
          '0%':   { transform: 'translateY(-100%)', opacity: '0' },
          '100%': { transform: 'translateY(0)',     opacity: '1' },
        },
        float: {
          '0%,100%': { transform: 'translateY(0px)' },
          '50%':     { transform: 'translateY(-6px)' },
        },
        radar: {
          '0%':   { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        waveform: {
          '0%':   { height: '4px' },
          '100%': { height: '24px' },
        },
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', '"Fira Code"', 'monospace'],
      },
    }
  },
  plugins: []
};
