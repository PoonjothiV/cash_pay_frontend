import { loginApi } from "../api";

// Dummy credentials
const DUMMY_CREDENTIALS = {
  admin: {
    username: "admin",
    password: "123",
    role: "admin"
  }
};

export const login = async ({ username, password, role }) => {
  // Validate all fields are provided
  if (!username || !password || !role) {
    return {
      success: false,
      message: "All fields are required",
    };
  }

  // 1. Try API Login
  try {
    const apiResult = await loginApi({ username, password, role });
    if (apiResult.success) {
      localStorage.setItem(
        "auth",
        JSON.stringify({
          id: apiResult.data.user.id,
          username: apiResult.data.user.username,
          role: apiResult.data.user.role,
          token: apiResult.data.token,
          isLoggedIn: true
        })
      );
      return { success: true };
    }
  } catch (error) {
    console.warn("Backend API failed, using dummy fallback:", error);
  }

  // 2. Fallback to Dummy Logic
  // Check if credentials match dummy admin credentials
  if (role === "admin") {
    if (username === DUMMY_CREDENTIALS.admin.username && password === DUMMY_CREDENTIALS.admin.password) {
      // Save login info
      localStorage.setItem(
        "auth",
        JSON.stringify({ username, role, isLoggedIn: true })
      );

      return {
        success: true,
      };
    } else {
      return {
        success: false,
        message: "Invalid admin credentials",
      };
    }
  }

  // For user role, accept any credentials (for now)
  // For user role, accept any credentials (for now)
  // DISABLE FALLBACK for Users to ensure we always get a valid ID from backend
  /*
  if (role === "user") {
    if (password.length < 3) {
      return {
        success: false,
        message: "Password must be at least 3 characters",
      };
    }

    localStorage.setItem(
      "auth",
      JSON.stringify({ username, role, isLoggedIn: true })
    );

    return {
      success: true,
    };
  }
  */

  return {
    success: false,
    message: "Login failed (API unreachable or Invalid Credentials)",
  };

  return {
    success: false,
    message: "Invalid role selected",
  };
};

export const logout = () => {
  localStorage.removeItem("auth");
};

export const isAuthenticated = () => {
  const auth = localStorage.getItem("auth");
  if (!auth) return false;

  try {
    const parsed = JSON.parse(auth);
    return parsed.isLoggedIn === true;
  } catch {
    return false;
  }
};

export const getAuthData = () => {
  const auth = localStorage.getItem("auth");
  if (!auth) return null;

  try {
    return JSON.parse(auth);
  } catch {
    return null;
  }
};

