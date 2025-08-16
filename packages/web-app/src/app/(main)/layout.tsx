
import Layout from '@/components/global/nav-layout';

import '@/styles/globals.scss';



type RootLayoutPropTypes = {
  children: React.ReactNode;
};

const MainLayout = ({ children }: Readonly<RootLayoutPropTypes>) => {
  return <Layout>{children}</Layout>;
};

export default MainLayout;
