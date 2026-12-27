import './globals.css';
export const metadata = {
  title: 'CIN & LLPIN Checker | FileSure',
  description:
    'Decode Indian company identifiers privately in your browser. Format validation, not registry verification.',
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
