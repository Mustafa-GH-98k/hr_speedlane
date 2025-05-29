import Layout from '@/components/global/nav-layout';

type RootLayoutPropTypes = {
  children: React.ReactNode;
};

const RootLayout = ({ children }: Readonly<RootLayoutPropTypes>) => {
  return (
    <html lang='en'>
      <body>
        <Layout>{children}</Layout>
      </body>
    </html>
  );
};

export default RootLayout;
