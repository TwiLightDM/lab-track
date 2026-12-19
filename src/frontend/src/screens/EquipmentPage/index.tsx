import { useState } from "react";

import { EquipmentList } from "@/entities/equipment";
import type { IGetEquipmentsParams } from "@/entities/equipment/model/types";
import { useGetEquipments } from "@/entities/equipment/hook/useGetEquipments";
import { useGetLocations } from "@/entities/location/hook/useGetLocations";

import { EquipmentFilters } from "./ui/EquipmentFilters/EquipmentFilters";

import "./EquipmentPage.sass";

export const EquipmentPage = () => {
  const [filters, setFilters] = useState<IGetEquipmentsParams>({});
  const [appliedFilters, setAppliedFilters] = useState<IGetEquipmentsParams>();

  const { data, isLoading, isError } = useGetEquipments(appliedFilters);

  const {
    data: locationsData,
    isLoading: isLocationsLoading,
    isError: isLocationsError,
  } = useGetLocations();

  const handleApplyFilters = () => {
    const applied: IGetEquipmentsParams = {};

    if (filters.name?.trim()) {
      applied.name = filters.name.trim();
    }

    if (filters.inventory_number?.trim()) {
      applied.inventory_number = filters.inventory_number.trim();
    }

    if (filters.state) {
      applied.state = filters.state;
    }

    if (filters.location_id !== undefined) {
      applied.location_id = filters.location_id;
    }

    setAppliedFilters(Object.keys(applied).length ? applied : undefined);
  };

  const handleResetFilters = () => {
    setFilters({});
    setAppliedFilters(undefined);
  };

  return (
    <main className="EquipmentPage">
      <h1 className="EquipmentPage__Title">Оборудование</h1>

      <div className="EquipmentPage__Content">
        <EquipmentFilters
          filters={filters}
          locations={locationsData?.data ?? []}
          isLocationsLoading={isLocationsLoading}
          isLocationsError={isLocationsError}
          onChange={setFilters}
          onApply={handleApplyFilters}
          onReset={handleResetFilters}
        />

        <section className="EquipmentPage__Results">
          {isLoading ? (
            <p>Загрузка оборудования...</p>
          ) : isError ? (
            <p>Не удалось загрузить оборудование.</p>
          ) : (
            <EquipmentList equipments={data?.data ?? []} />
          )}
        </section>
      </div>
    </main>
  );
};
