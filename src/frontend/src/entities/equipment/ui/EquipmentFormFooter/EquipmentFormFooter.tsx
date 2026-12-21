import type { ReactNode } from "react";

interface EquipmentFormFooterProps {
  className: string;
  errors: string[];
  children: ReactNode;
}

export const EquipmentFormFooter = ({
  className,
  errors,
  children,
}: EquipmentFormFooterProps) => {
  return (
    <>
      {errors.map((error) => (
        <p className={`${className}__Error`} key={error}>
          {error}
        </p>
      ))}

      <div className={`${className}__Actions`}>{children}</div>
    </>
  );
};
