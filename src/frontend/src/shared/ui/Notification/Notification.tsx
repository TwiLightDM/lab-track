import { useEffect, useRef } from "react";

import successImage from "./Success.png";
import errorImage from "./Error.png";

import "./Notification.sass";

export type NotificationType = "success" | "error";

interface NotificationProps {
  type: NotificationType;
  message?: string;
  duration?: number;
  onClose: () => void;
}

export const Notification = ({
  type,
  message,
  duration = 2000,
  onClose,
}: NotificationProps) => {
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      onCloseRef.current();
    }, duration);

    return () => window.clearTimeout(timeoutId);
  }, [duration]);

  const isSuccess = type === "success";

  return (
    <div
      className={`Notification Notification--${type}`}
      role={isSuccess ? "status" : "alert"}
      aria-live={isSuccess ? "polite" : "assertive"}
    >
      <img
        className="Notification__Image"
        src={isSuccess ? successImage : errorImage}
        alt=""
      />

      <span className="Notification__Message">
        {message ||
          (isSuccess
            ? "Успешно!"
            : "Произошла ошибка. Попробуйте ещё раз.")}
      </span>
    </div>
  );
};
