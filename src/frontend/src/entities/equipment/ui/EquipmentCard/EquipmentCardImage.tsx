interface EquipmentCardImageProps {
  imageUrl: string | null;
  name: string;
}

export const EquipmentCardImage = ({
  imageUrl,
  name,
}: EquipmentCardImageProps) => (
  <div className="EquipmentCard__Image">
    {imageUrl ? <img src={imageUrl} alt={name} /> : <span>Нет фото</span>}
  </div>
);
