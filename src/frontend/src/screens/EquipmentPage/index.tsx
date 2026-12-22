import { useState } from "react";

import { EquipmentList } from "@/entities/equipment";
import type { IGetEquipmentsParams } from "@/entities/equipment/model/types";
import { useGetEquipments } from "@/entities/equipment/hook/useGetEquipments";
import { useGetLocations } from "@/entities/location/hook/useGetLocations";

import { EquipmentFilters } from "./ui/EquipmentFilters/EquipmentFilters";

import { Pagination } from "@/shared/ui/Pagination";

import "./EquipmentPage.sass";

const PAGE_LIMIT = 18;

export const EquipmentPage = () => {
  const [filters, setFilters] = useState<IGetEquipmentsParams>({});
  const [appliedFilters, setAppliedFilters] = useState<IGetEquipmentsParams>();
  const [currentPage, setCurrentPage] = useState(1);

  const { data, isLoading, isError, isFetching } = useGetEquipments({
    ...appliedFilters,
    page: currentPage,
    limit: PAGE_LIMIT,
  });

  const {
    data: locationsData,
    isLoading: isLocationsLoading,
    isError: isLocationsError,
  } = useGetLocations();

  const total = data?.data.total ?? 0;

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

    setCurrentPage(1);
    setAppliedFilters(Object.keys(applied).length ? applied : undefined);
  };

  const handleResetFilters = () => {
    setFilters({});
    setCurrentPage(1);
    setAppliedFilters(undefined);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  return (
    <main className="EquipmentPage">
      <h1 className="EquipmentPage__Title">Оборудование</h1>

      <div className="EquipmentPage__Content">
        <div className="EquipmentPage__Filters">
          <EquipmentFilters
            filters={filters}
            locations={locationsData?.data ?? []}
            isLocationsLoading={isLocationsLoading}
            isLocationsError={isLocationsError}
            onChange={setFilters}
            onApply={handleApplyFilters}
            onReset={handleResetFilters}
          />
        </div>

        <section className="EquipmentPage__Results">
          {isLoading ? (
            <p>Загрузка оборудования...</p>
          ) : isError ? (
            <p>Не удалось загрузить оборудование.</p>
          ) : (
            <>
              <EquipmentList equipments={data?.data.items ?? []} />

              <Pagination
                currentPage={currentPage}
                total={total}
                limit={PAGE_LIMIT}
                onPageChange={handlePageChange}
                isLoading={isFetching}
              />
            </>
          )}
        </section>
      </div>
    </main>
  );
};
