import { useState } from "react";

import {
  type IEquipmentCategoryResponse,
  useGetEquipmentCategories,
} from "@/entities/equipment-category";

import { CreateEquipmentCategoryForm } from "@/features/create-equipment-category/ui/CreateEquipmentCategoryForm";
import { UpdateEquipmentCategoryForm } from "@/features/update-equipment-category";
import { DeleteEquipmentCategoryModal } from "@/features/delete-equipment-category";

import deleteIcon from "@/shared/assets/icons/delete.svg";
import editIcon from "@/shared/assets/icons/ruchka.svg";
import "../../ManagementSections.sass";

export const CategoriesContent = () => {
  const [isCreating, setIsCreating] = useState(false);
  const [editingCategory, setEditingCategory] =
    useState<IEquipmentCategoryResponse | null>(null);
  const [deletingCategory, setDeletingCategory] =
    useState<IEquipmentCategoryResponse | null>(null);

  const {
    data: categoriesResponse,
    isLoading,
    isError,
  } = useGetEquipmentCategories();

  const categories = categoriesResponse?.data ?? [];

  return (
    <section className="ManagementSections__Section">
      <div className="ManagementSections__SectionHeader">
        <h2 className="ManagementSections__SectionTitle">Категории</h2>

        <button
          type="button"
          className="ManagementSections__AddButton"
          onClick={() => setIsCreating(true)}
        >
          + Добавить категорию
        </button>
      </div>

      {isLoading ? (
        <p className="ManagementSections__Message">Загрузка категорий...</p>
      ) : isError ? (
        <p className="ManagementSections__Message ManagementSections__Message--Error">
          Не удалось загрузить категории.
        </p>
      ) : categories.length === 0 ? (
        <p className="ManagementSections__Message">
          Категории пока не добавлены.
        </p>
      ) : (
        <div className="ManagementSections__TableWrapper">
          <table className="ManagementSections__Table">
            <thead>
              <tr>
                <th>Название</th>
                <th>Описание</th>
                <th>Действия</th>
              </tr>
            </thead>

            <tbody>
              {categories.map((category) => (
                <tr key={category.id}>
                  <td>{category.name}</td>
                  <td>{category.description || "—"}</td>

                  <td>
                    <div className="ManagementSections__Actions">
                      <button
                        type="button"
                        className="ManagementSections__ActionButton"
                        onClick={() => setEditingCategory(category)}
                        aria-label={`Редактировать категорию ${category.name}`}
                      >
                        <img src={editIcon} alt="" />
                      </button>

                      <button
                        type="button"
                        className="ManagementSections__ActionButton ManagementSections__ActionButton--Delete"
                        onClick={() => setDeletingCategory(category)}
                        aria-label={`Удалить категорию ${category.name}`}
                      >
                        <img src={deleteIcon} alt="" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {isCreating && (
        <CreateEquipmentCategoryForm onClose={() => setIsCreating(false)} />
      )}

      {editingCategory && (
        <UpdateEquipmentCategoryForm
          category={editingCategory}
          onClose={() => setEditingCategory(null)}
        />
      )}

      {deletingCategory && (
        <DeleteEquipmentCategoryModal
          category={deletingCategory}
          onClose={() => setDeletingCategory(null)}
        />
      )}
    </section>
  );
};
