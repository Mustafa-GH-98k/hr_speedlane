import { IconName } from '@/assets/icons';
import { Button } from '@/components/shadcn-ui/button';
import { ButtonProps } from '@/components/shadcn-ui/button';
import { Icon } from '@/components/ui/icon';

type IconButtonPropTypes = {
  icon: IconName;
  alt: string;
  width?: number;
  height?: number;
  text?: string;
  invert?: boolean;
  onClick?: () => void;
};

const IconButton: React.FC<IconButtonPropTypes & ButtonProps> = ({
  icon,
  width,
  height,
  text,
  onClick,
  ...props
}) => {
  return (
    <Button
      onClick={onClick}
      className='flex items-center justify-center space-x-2'
      {...props}
    >
      <Icon icon={icon} width={width} height={height} />
      {text && <h3 className='text-base'>{text}</h3>}
    </Button>
  );
};

export default IconButton;
