import './globals.css';

export const metadata = {
  title: 'LOYXA — Rasm Yaxshilash',
  description: 'AI yordamida professional rasm yaxshilash',
};

export default function RootLayout({ children }) {
  return (
    <html lang="uz">
      <body>{children}</body>
    </html>
  );
}
