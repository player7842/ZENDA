import { useTheme } from '../context/ThemeContext';

export default function ZendaLogo({ className }) {
  const { theme } = useTheme();
  return (
    <img
      className={className}
      src={theme === 'light' ? '/logos/logo-light.png' : '/logos/logo-dark.png'}
      alt="ZENDA"
      width="480"
      height="150"
    />
  );
}
