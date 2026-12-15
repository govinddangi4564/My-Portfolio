export default function TiltCard({
  children,
  className = "",
  style = {},
}) {
  return (
    <div className={`relative card-lift ${className}`} style={style}>
      {children}
    </div>
  );
}
