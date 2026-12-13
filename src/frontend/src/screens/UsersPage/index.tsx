import { useState } from "react";

import { useGetUsers, USER_ROLE_LABELS } from "@/entities/user";
import type { IUser } from "@/entities/user";
import { CreateUserForm } from "@/features/create-user";
import { DeleteUserModal } from "@/features/delete-user";
import { EditUserForm } from "@/features/edit-user";
import Button from "@/shared/ui/Button";
import deleteIcon from "@/shared/assets/icons/delete.svg";
import editIcon from "@/shared/assets/icons/ruchka.svg";

import "./UsersPage.sass";

const UsersPage = () => {
  const [editingUser, setEditingUser] = useState<IUser | null>(null);
  const [deletingUser, setDeletingUser] = useState<IUser | null>(null);
  const [isCreatingUser, setIsCreatingUser] = useState(false);

  const {
    data: users,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useGetUsers();

  if (isLoading) {
    return (
      <main className="UsersPage UsersPage--Centered">
        <div className="UsersPage__Loader" />
      </main>
    );
  }

  if (isError) {
    return (
      <main className="UsersPage UsersPage--Centered">
        <Button onClick={() => refetch()} loading={isFetching}>
          Ошибка. Перезагрузите приложение
        </Button>
      </main>
    );
  }

  return (
    <main className="UsersPage">
      <div className="UsersPage__Header">
        <h1 className="UsersPage__Title">Управление пользователями системы</h1>

        <button
          className="UsersPage__CreateButton"
          type="button"
          onClick={() => setIsCreatingUser(true)}
        >
          + Создать пользователя
        </button>
      </div>

      {!users?.length ? (
        <p className="UsersPage__Empty">Пользователи не найдены.</p>
      ) : (
        <div className="UsersPage__TableWrapper">
          <table className="UsersPage__Table">
            <thead>
              <tr>
                <th>Имя</th>
                <th>Email</th>
                <th>Роль</th>
                <th>Действия</th>
              </tr>
            </thead>

            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>
                    {user.name} {user.surname}
                  </td>
                  <td>{user.email}</td>
                  <td>{USER_ROLE_LABELS[user.role]}</td>
                  <td>
                    <div className="UsersPage__Actions">
                      <button
                        className="UsersPage__ActionButton"
                        type="button"
                        aria-label={`Редактировать пользователя ${user.name} ${user.surname}`}
                        title="Редактировать"
                        onClick={() => setEditingUser(user)}
                      >
                        <img src={editIcon} alt="" />
                      </button>

                      <button
                        className="UsersPage__ActionButton UsersPage__ActionButton--Delete"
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
    </main>
  );
};

export default UsersPage;
