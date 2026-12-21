interface EquipmentCategoryFormFieldsProps {
  className: string;
  name: string;
  description: string;
  onNameChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
}

export const EquipmentCategoryFormFields = ({
  className,
  name,
  description,
  onNameChange,
  onDescriptionChange,
}: EquipmentCategoryFormFieldsProps) => {
  return (
    <div className={`${className}__Fields`}>
      <label className={`${className}__Field`}>
        <span>Название</span>
        <input
          type="text"
          value={name}
          onChange={(event) => onNameChange(event.target.value)}
          placeholder="Введите название категории"
          required
        />
      </label>

      <label className={`${className}__Field`}>
        <span>Описание</span>
        <textarea
          value={description}
          onChange={(event) => onDescriptionChange(event.target.value)}
          placeholder="Введите описание категории"
          rows={4}
        />
      </label>
    </div>
  );
};
