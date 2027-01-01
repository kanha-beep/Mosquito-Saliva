import './globals.css';

export const metadata = {
  title: 'Mosquito Hunt',
  description: 'A tiny mosquito hunting game',
};

export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
