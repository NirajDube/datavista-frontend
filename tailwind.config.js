/** @type {import('tailwindcss').Config} */
export default {
	content: [
		'./index.html',
		'./src/**/*.{js,jsx,ts,tsx}'
	],
	theme: {
		extend: {
			colors: {
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',

				card: 'hsl(var(--card))',
				'card-foreground': 'hsl(var(--card-foreground))',

				popover: 'hsl(var(--popover))',
				'popover-foreground': 'hsl(var(--popover-foreground))',

				primary: 'hsl(var(--primary) / <alpha-value>)',
				'primary-foreground': 'hsl(var(--primary-foreground))',

				secondary: 'hsl(var(--secondary))',
				'secondary-foreground': 'hsl(var(--secondary-foreground))',

				muted: 'hsl(var(--muted) / <alpha-value>)',
				'muted-foreground': 'hsl(var(--muted-foreground))',

				accent: 'hsl(var(--accent) / <alpha-value>)',
				'accent-foreground': 'hsl(var(--accent-foreground))',

				destructive: 'hsl(var(--destructive))',
				'destructive-foreground': 'hsl(var(--destructive-foreground))',

				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',

				'sidebar-background': 'hsl(var(--sidebar-background))',
				'sidebar-foreground': 'hsl(var(--sidebar-foreground))',
				'sidebar-muted': 'hsl(var(--sidebar-muted))',
				'sidebar-active': 'hsl(var(--sidebar-active))',
				'sidebar-active-foreground': 'hsl(var(--sidebar-active-foreground))',

				'classification-sensitive': 'hsl(var(--classification-sensitive))',
				'classification-confidential': 'hsl(var(--classification-confidential))',
				'classification-internal': 'hsl(var(--classification-internal))',

				'metric-blue': 'hsl(var(--metric-blue))',
				'metric-yellow': 'hsl(var(--metric-yellow))',
				'metric-purple': 'hsl(var(--metric-purple))'
			}
		}
	},
	plugins: []
}
