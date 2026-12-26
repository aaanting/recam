// Login API
export async function loginUser(email: string, password: string) {
  const response = await fetch("/api/Auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: email.trim(),
      password: password,
    }),
  });

  return response;
}

// Register API
export async function registerUser(
  companyName: string,
  email: string,
  password: string,
  confirmPassword: string,
) {
  const response = await fetch("/api/Auth/register", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      photographyCompanyName: companyName,
      email: email,
      password: password,
      confirmPassword: confirmPassword,
    }),
  });

  return response;
}

function isTokenExpired(token: string) {
  const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
  const { exp } = JSON.parse(atob(payload));

  return exp * 1000 < Date.now();
}

export function checkToken() {
  const token = sessionStorage.getItem("token");

  if (!token) {
    throw new Error("Please sign in.");
  }

  if (isTokenExpired(token)) {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("role");
    window.location.href = "/login";
    throw new Error("Login expired. Please sign in again.");
  }

  return token;
}
