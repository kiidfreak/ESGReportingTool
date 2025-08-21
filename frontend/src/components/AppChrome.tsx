"use client"

import { usePathname } from 'next/navigation'
import Navigation from '@/components/Navigation'

export default function AppChrome() {
	const pathname = usePathname()
	const isHome = pathname === '/'

	if (isHome) return null
	return <Navigation />
}
