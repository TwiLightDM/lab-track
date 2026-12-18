import { useState } from "react";

import { useGetUsers, USER_ROLE_LABELS } from "@/entities/user";
import { useAuth } from "@/entities/user/hook/useAuth";
import type { IUser } from "@/entities/user";

import { CreateUserForm } from "@/features/create-user";
import { DeleteUserModal } from "@/features/delete-user";
import { EditUserForm } from "@/features/edit-user";

import Button from "@/shared/ui/Button";

import deleteIcon from "@/shared/assets/icons/delete.svg";
import editIcon from "@/shared/assets/icons/ruchka.svg";

export const UsersContent = () => {
  const [editingUser, setEditingUser] = useState<IUser | null>(null);
  const [deletingUser, setDeletingUser] = useState<IUser | null>(null);
  const [isCreatingUser, setIsCreatingUser] = useState(false);

  const { user: currentUser } = useAuth();

  const {
    data: users,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useGetUsers();

  if (isLoading) {
    return (
      <section className="ManagementSections__Section">
        <p className="ManagementSections__Message">Загрузка пользователей...</p>
      </section>
    );
  }

  if (isError) {
    return (
      <section className="ManagementSections__Section">
        <Button onClick={() => refetch()} loading={isFetching}>
          Ошибка. Перезагрузите приложение
        </Button>
      </section>
    );
  }

  const filteredUsers = users?.filter((user) => user.id !== currentUser?.id);

  return (
    <section className="ManagementSections__Section">
      <div className="ManagementSections__SectionHeader">
        <h2 className="ManagementSections__SectionTitle">Пользователи</h2>

        <button
          className="ManagementSections__AddButton"
          type="button"
          onClick={() => setIsCreatingUser(true)}
        >
          + Создать пользователя
        </button>
      </div>

      {!filteredUsers?.length ? (
        <p className="ManagementSections__Message">Пользователи не найдены.</p>
      ) : (
        <div className="ManagementSections__TableWrapper">
          <table className="ManagementSections__Table">
            <thead>
              <tr>
                <th>Имя</th>
                <th>Email</th>
                <th>Роль</th>
                <th>Действия</th>
              </tr>
            </thead>

            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id}>
                  <td>
                    {user.name} {user.surname}
                  </td>
                  <td>{user.email}</td>
                  <td>{USER_ROLE_LABELS[user.role]}</td>
                  <td>
                    <div className="ManagementSections__Actions">
                      <button
                        className="ManagementSections__ActionButton"
                        type="button"
                        aria-label={`Редактировать пользователя ${user.name} ${user.surname}`}
                        title="Редактировать"
                        onClick={() => setEditingUser(user)}
                      >
                        <img src={editIcon} alt="" />
                      </button>

                      <button
                        className="ManagementSections__ActionButton ManagementSections__ActionButton--Delete"
                        type="button"
                        aria-label={`Удалить пользователя ${user.name} ${user.surname}`}
                        title="Удалить"
                        onClick={() => setDeletingUser(user)}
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

      {isCreatingUser && (
        <CreateUserForm
          onSuccess={() => setIsCreatingUser(false)}
          onCancel={() => setIsCreatingUser(false)}
        />
      )}

      {editingUser && (
        <EditUserForm user={editingUser} onClose={() => setEditingUser(null)} />
      )}

      {deletingUser && (
        <DeleteUserModal
          user={deletingUser}
          onClose={() => setDeletingUser(null)}
        />
      )}
    </section>
  );
};
