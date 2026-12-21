import type { ReactNode } from "react";

interface UserFormFooterProps {
  className: string;
  isError: boolean;
  errorMessage: string;
  children: ReactNode;
}

export const UserFormFooter = ({
  className,
  isError,
  errorMessage,
  children,
}: UserFormFooterProps) => {
  return (
    <>
      {isError && <p className={`${className}__Error`}>{errorMessage}</p>}

      <div className={`${className}__Actions`}>{children}</div>
    </>
  );
};
