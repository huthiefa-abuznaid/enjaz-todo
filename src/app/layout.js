import "@fontsource-variable/inter/index.css";
import "@fontsource/ibm-plex-sans-arabic/arabic-400.css";
import "@fontsource/ibm-plex-sans-arabic/arabic-600.css";
import "./globals.css";
import { PreferencesProvider } from "@/context/preferences-context";
import AppShell from "@/components/layout/app-shell";
import en from "@/i18n/en";

export const runtime = "nodejs";
export const metadata = {
  description: en.tagline,
};
const initialTheme = `(function(){
 let mode;
 try{mode=localStorage.getItem('enjaz.preferences.theme')}catch{}
 document.documentElement.dataset.theme=mode==='light'||mode==='dark'?mode:matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'
})()`;
export default function RootLayout({ children }) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <head>
        <script>{initialTheme}</script>
      </head>
      <body>
        <PreferencesProvider>
          <AppShell>{children}</AppShell>
        </PreferencesProvider>
      </body>
    </html>
  );
}
