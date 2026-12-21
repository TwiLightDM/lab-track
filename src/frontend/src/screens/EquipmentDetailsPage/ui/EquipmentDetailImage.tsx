interface EquipmentDetailImageProps {
  imageUrl?: string;
  equipmentName: string;
}

export const EquipmentDetailImage = ({
  imageUrl,
  equipmentName,
}: EquipmentDetailImageProps) => {
  return (
    <div className="EquipmentDetailPage__Image">
      {imageUrl ? (
        <img src={imageUrl} alt={equipmentName} />
      ) : (
        <span>Нет фотографии</span>
      )}
    </div>
  );
};
