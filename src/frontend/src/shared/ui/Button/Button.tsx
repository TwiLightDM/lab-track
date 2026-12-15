import type { ButtonHTMLAttributes, ReactNode } from "react";
import "./Button.sass";

export type ButtonSize = "small" | "medium" | "large";
export type ButtonVariant = "primary" | "outline" | "danger";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  size?: ButtonSize;
  variant?: ButtonVariant;
  children: ReactNode;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  loading?: boolean;
}

const Button = ({
  size = "medium",
  variant = "primary",
  children,
  leftIcon,
  rightIcon,
  loading = false,
  disabled,
  className = "",
  ...rest
}: ButtonProps) => {
  return (
    <button
      className={`Button Button--${size} Button--${variant} ${className}`}
      disabled={disabled || loading}
      {...rest}
    >
      {loading && <span className="Button__Loader" />}

      <span className="Button__Content">
        {leftIcon && <span>{leftIcon}</span>}
        {children}
        {rightIcon && <span>{rightIcon}</span>}
      </span>
    </button>
  );
};

export default Button;
