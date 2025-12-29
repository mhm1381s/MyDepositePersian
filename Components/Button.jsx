function Button(props){
  const {
    as = 'button',
    type = 'button',
    onClick,
    icon,
    children,
    variant = 'primary',
    size = 'md',
    className = '',
    disabled
  } = props;
  const sizeClassMap = {
    sm: 'btn-sm',
    md: 'btn-md',
    lg: 'btn-lg'
  };
  const variantClassMap = {
    primary: 'btn-primary',
    ghost: 'btn-ghost',
    danger: 'btn-danger',
    outline: 'btn-ghost',
    'danger-ghost': 'btn-danger'
  };
  const base = 'btn ' + (sizeClassMap[size] || sizeClassMap.md);
  const variantClass = variantClassMap[variant] || variantClassMap.primary;
  const disabledClass = disabled ? 'opacity-60 cursor-not-allowed' : '';
  const cls = Util.cls(base, variantClass, disabledClass, className);
  const Comp = as;
  const handleClick = disabled ? undefined : onClick;
  return (
    React.createElement(
      Comp,
      {
        type: as === 'button' ? type : undefined,
        onClick: handleClick,
        className: cls,
        'aria-disabled': disabled || undefined
      },
      icon,
      children
    )
  );
}
