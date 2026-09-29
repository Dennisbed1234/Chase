import React from 'react';

export const metadata = {
  title: 'Chase Online Banking',
  description: 'Sign in to your account',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body style={{ margin: 0, padding: 0 }}>
        {children}
      </body>
    </html>
  );
}
