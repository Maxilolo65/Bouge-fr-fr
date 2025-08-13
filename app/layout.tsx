export const metadata = { title: "bougefr – OpenAgenda (réel)", description: "Sorties • France & DOM-TOM" };
export default function RootLayout({ children }) {
  return <html lang="fr"><body style={{fontFamily:'Inter, system-ui, Arial', background:'#f7f7f8', color:'#111', margin:0}}>{children}</body></html>;
}