interface LocationFormFieldsProps {
  className: string;
  address: string;
  room: string;
  isActive: boolean;
  onAddressChange: (value: string) => void;
  onRoomChange: (value: string) => void;
  onIsActiveChange: (value: boolean) => void;
}

export const LocationFormFields = ({
  className,
  address,
  room,
  isActive,
  onAddressChange,
  onRoomChange,
  onIsActiveChange,
}: LocationFormFieldsProps) => {
  return (
    <div className={`${className}__Fields`}>
      <label className={`${className}__Field`}>
        <span>Адрес</span>
        <input
          type="text"
          value={address}
          onChange={(event) => onAddressChange(event.target.value)}
          placeholder="Введите адрес"
          required
        />
      </label>

      <label className={`${className}__Field`}>
        <span>Номер кабинета</span>
        <input
          type="number"
          min="0"
          step="1"
          value={room}
          onChange={(event) => onRoomChange(event.target.value)}
          placeholder="Введите номер кабинета"
          required
        />
      </label>

      <label className={`${className}__Checkbox`}>
        <input
          type="checkbox"
          checked={isActive}
          onChange={(event) => onIsActiveChange(event.target.checked)}
        />
        <span>Локация активна</span>
      </label>
    </div>
  );
};
