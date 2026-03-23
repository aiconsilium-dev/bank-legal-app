/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#fafafa',
        surface:    '#ffffff',
        border:     '#e5e7eb',
        'text-primary':   '#111827',
        'text-secondary': '#6b7280',
        'text-tertiary':  '#9ca3af',
        accent:       '#2563eb',
        'accent-hover': '#1d4ed8',
        success:      '#059669',
        danger:       '#dc2626',
        'sidebar-bg':     '#111827',
        'sidebar-text':   '#d1d5db',
        'sidebar-active': 'rgba(255,255,255,0.1)',
        // legacy aliases (used in a few places)
        primary:   '#2563eb',
        secondary: '#1d4ed8',
        muted:     '#6b7280',
        text:      '#111827',
        card:      '#ffffff',
      }
    },
  },
  plugins: [],
}
