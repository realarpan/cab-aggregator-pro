import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {title:'CAB Aggregator Pro — Every way to move.',description:'Compare your journey and explore mobility options in one beautifully clear workspace.',applicationName:'CAB Aggregator Pro',themeColor:'#090b12'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
