import type { AuthDependencies } from '../application/auth/auth-dependencies.js';
import { createCreateUserUseCase } from '../application/users/create-user.use-case.js';
import { createDeleteUserUseCase } from '../application/users/delete-user.use-case.js';
import {
  createGetUserUseCase,
  createListUsersUseCase,
} from '../application/users/read-users.use-case.js';
import { createUpdateUserUseCase } from '../application/users/update-user.use-case.js';

export function createUserServices(auth: AuthDependencies) {
  const users = {
    unitOfWork: auth.unitOfWork,
    passwordHasher: auth.passwordHasher,
    clock: auth.clock,
  };
  return {
    getUser: createGetUserUseCase(auth.unitOfWork),
    listUsers: createListUsersUseCase(auth.unitOfWork),
    createUser: createCreateUserUseCase(users),
    updateUser: createUpdateUserUseCase(users),
    deleteUser: createDeleteUserUseCase(users),
  };
}
