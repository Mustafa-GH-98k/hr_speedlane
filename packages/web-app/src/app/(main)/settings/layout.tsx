
import '@/styles/globals.scss';
import SettingsLayout from '@/components/settings/settings-layout';

type RootLayoutPropTypes = {
  children: React.ReactNode;
};

const SettingsPageLayout = ({ children }: Readonly<RootLayoutPropTypes>) => {
  return <SettingsLayout>{children}</SettingsLayout>;
};

export default SettingsPageLayout;
