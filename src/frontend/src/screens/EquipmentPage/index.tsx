import { EquipmentList } from "@/entities/equipment";
import "./EquipmentPage.sass";
import { useGetEquipments } from "@/entities/equipment/hook/useGetEquipments";

export const EquipmentPage = () => {
  const { data, isLoading, isError } = useGetEquipments();

  if (isLoading) {
    return (
      <main className="EquipmentPage">
        <h1 className="EquipmentPage__Title">Оборудование</h1>
        <p>Загрузка оборудования...</p>
      </main>
    );
  }

  if (isError) {
    return (
      <main className="EquipmentPage">
        <h1 className="EquipmentPage__Title">Оборудование</h1>
        <p>Не удалось загрузить оборудование.</p>
      </main>
    );
  }

  return (
    <main className="EquipmentPage">
      <h1 className="EquipmentPage__Title">Оборудование</h1>

      <EquipmentList equipments={data?.data ?? []} />
    </main>
  );
};
