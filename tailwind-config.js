tailwind.config = {
  darkMode: 'class',
  theme: { extend: {
    colors: {
      background: 'hsl(var(--background))', foreground: 'hsl(var(--foreground))', card: 'hsl(var(--card))',
      'card-foreground': 'hsl(var(--card-foreground))', primary: 'hsl(var(--primary))',
      'primary-foreground': 'hsl(var(--primary-foreground))', secondary: 'hsl(var(--secondary))',
      'secondary-foreground': 'hsl(var(--secondary-foreground))', muted: 'hsl(var(--muted))',
      'muted-foreground': 'hsl(var(--muted-foreground))', border: 'hsl(var(--border))', ring: 'hsl(var(--ring))'
    },
    boxShadow: { soft: '0 14px 40px rgba(15, 23, 42, 0.08)' }
  }}
};
