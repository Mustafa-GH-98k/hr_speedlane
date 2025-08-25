import SettingsLayout from '@/components/settings/settings-layout';

import '@/styles/globals.scss';

type RootLayoutPropTypes = {
  children: React.ReactNode;
};

const SettingsPageLayout = ({ children }: Readonly<RootLayoutPropTypes>) => {
  return <SettingsLayout>{children}</SettingsLayout>;
};

export default SettingsPageLayout;
