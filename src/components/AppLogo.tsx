interface AppLogoProps {
  size?: number;
  radius?: number;
  className?: string;
}

export function AppLogo({ size = 44, radius = 12, className = '' }: AppLogoProps) {
  return (
    <img
      src="/yukti-marg-logo.jpg"
      alt="Yukti Marg Logo"
      width={size}
      height={size}
      className={className}
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        objectFit: 'cover',
        display: 'block',
        border: '1px solid rgba(245, 158, 11, 0.4)',
        boxShadow: '0 8px 24px -6px rgba(2, 6, 23, 0.75)',
        flexShrink: 0,
      }}
    />
  );
}
