/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                'bg-primary': '#0a0a0f',
                'bg-surface': '#13131a',
                'bg-elevated': '#1c1c26',
                'border': '#2a2a3a',
                'accent': '#6366f1',
                'accent-hover': '#4f46e5',
                'text-primary': '#f0f0ff',
                'text-secondary': '#8b8ba7',
                'text-muted': '#4a4a62',
                'danger': '#ef4444',
                'success': '#22c55e',
            },
            fontFamily: {
                'mono': ['"Space Mono"', 'monospace'],
                'sans': ['Inter', 'system-ui', 'sans-serif'],
            },
            boxShadow: {
                'glow': '0 0 20px rgba(99, 102, 241, 0.15)',
                'glow-lg': '0 0 40px rgba(99, 102, 241, 0.2)',
            },
        },
    },
    plugins: [],
}
