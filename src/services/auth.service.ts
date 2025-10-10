const API_BASE_URL = `http://localhost:3000/api`

type User = {
  id: number;
  name: string;
  passwor: string;
}

type HealthResponse = {
  onlineUsers: Array<User>;
  status: "ok" | undefined;
  timestamp: string;
}

export const healthServerStatus = async (): Promise<boolean> => {
  const res = await fetch(`${API_BASE_URL}/health`);
  if (!res.ok) return false;
  const { status } = await res.json() as HealthResponse;
  return status === "ok"
    ? true
    : false;
}
export const loginAuth = async (name: string, password: string) => {
  try {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name, password }),
    });
    const body = await res.json();
    if (res.status === 401) {
      return { error: body.error as string }
    }
    if (res.status === 500) {
      return { error: `Tenemos un problema con nuestros servicios! Lo lamentamos, intenta más tarde` }
    }
    return {
      user: body.user as string,
      token: body.token as string,
      messages: body.messages as string[],
    }
  } catch (error) {
    return {
      error: "There's an unknown error"
    }
  }
}
export const registerAuth = async (name: string, password: string) => {
  try {
    const res = await fetch(`${API_BASE_URL}/auth/register`, {
      method: "POST",
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name, password }),
    });
    const body = await res.json();
    if (res.status === 400) {
      return { error: `El nombre de usuario "${name}" ya existe! Prueba con otro` }
    }
    if (res.status === 500) {
      return { error: `Tenemos un problema con nuestros servicios! Lo lamentamos, intenta más tarde` }
    }
    return {
      user: body.user as string,
      token: body.token as string,
    }
  } catch (error) {
    return {
      error: `Tenemos un problema con nuestros servicios! Lo lamentamos, intenta más tarde`
    }
  }
}