interface EquipmentDetailDescriptionProps {
  description?: string;
}

export const EquipmentDetailDescription = ({
  description,
}: EquipmentDetailDescriptionProps) => {
  return (
    <div className="EquipmentDetailPage__Description">
      <h2>Описание</h2>
      <p>{description || "Описание отсутствует"}</p>
    </div>
  );
};
