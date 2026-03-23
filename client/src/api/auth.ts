import apiClient from './client';

export interface LoginRequest {
  orgName: string;
  userName: string;
  password: string;
}

export interface User {
  id: string;
  orgName: string;
  userName: string;
}

export async function login(data: LoginRequest): Promise<{ token: string; user: User }> {
  const response = await apiClient.post('/auth/login', data);
  return response.data;
}
