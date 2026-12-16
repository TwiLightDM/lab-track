import type { IEquipmentResponse } from "@/entities/equipment";
import { EquipmentCard } from "../EquipmentCard/EquipmentCard";
import "./EquipmentList.sass";

interface EquipmentListProps {
  equipments: IEquipmentResponse[];
}

export const EquipmentList = ({ equipments }: EquipmentListProps) => {
  if (!equipments.length) {
    return <div className="EquipmentList__Empty">Оборудование не найдено</div>;
  }

  return (
    <div className="EquipmentList">
      {equipments.map((equipment) => (
        <EquipmentCard key={equipment.id} equipment={equipment} />
      ))}
    </div>
  );
};
