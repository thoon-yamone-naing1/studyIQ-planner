import { useState, type ChangeEvent, type FormEvent } from "react";
import type { Login } from "../model/LoginDto";
import { Link, useNavigate } from "react-router-dom";
import { loginApiCall, setLoggedInUserName, setRoleName, setToken } from "../service/AuthService";

export default function LoginComponent() {
  const [login, setLogin] = useState<Login>({ username: "", password: "" });
  
  // New state for handling error feedback
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ username?: boolean; password?: boolean }>({});
  
  const navigator = useNavigate();

  const formLogin = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setLogin({ ...login, [name]: value });
    
    // Clear the red border for a field as soon as the user types in it
    if (fieldErrors[name as keyof typeof fieldErrors]) {
      setFieldErrors({ ...fieldErrors, [name]: false });
    }
  };

  const submitHandler = (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null); // Clear previous errors

    // Validation Check: Ensure fields aren't empty
    const errors = {
      username: !login.username.trim(),
      password: !login.password.trim()
    };

    if (errors.username || errors.password) {
      setFieldErrors(errors);
      // No global message here as requested, just the red lines and field help
      return;
    }

    loginApiCall(login).then((response) => {
      const { role, userId } = response.data; 

      const token = `Basic ${btoa(`${login.username}:${login.password}`)}`;
      
      setToken(token);
      setLoggedInUserName(login.username);
      setRoleName(role); 

      if (userId) {
        sessionStorage.setItem("userId", userId.toString());
      }
      
      if (role === "ROLE_USER" || role === "ROLE_ADMIN") {
        window.location.href = "/study-tasks"; 
      } else {
        window.location.reload();
      }
      
    }).catch(error => {
      console.error("Login failed:", error);
      // Only appears when username/password is actually wrong
      setErrorMessage("Invalid credentials. Access denied.");
    });
  };

  return (
    <div className="relative z-10 flex min-h-[80vh] items-center justify-center bg-slate-50 px-6">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-center gap-3">
          <span className="h-px w-8 bg-slate-300"></span>
          <h1 className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">
            Welcome Back
          </h1>
          <span className="h-px w-8 bg-slate-300"></span>
        </div>

        <div className="relative rounded-2xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-200/50">
          <h2 className="mb-8 text-center text-3xl font-light tracking-tight text-slate-800">
            Account <span className="font-bold text-indigo-600">Login</span>
          </h2>

          {/* Logic: Only show credential error if set */}
          {errorMessage && (
            <div className="mb-6 p-3 bg-red-50 border border-red-100 rounded-xl text-center">
              <p className="text-xs font-bold text-red-600 uppercase tracking-tight">
                {errorMessage}
              </p>
            </div>
          )}

          <form onSubmit={submitHandler} className="space-y-5">
            <div className="space-y-1.5">
              <label className="ml-1 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                Username
              </label>
              <input
                type="text"
                name="username"
                onChange={formLogin}
                placeholder="Enter your username"
                // Dynamic Border: Red if empty
                className={`w-full rounded-xl border ${fieldErrors.username ? 'border-red-500 bg-red-50/30' : 'border-slate-200 bg-slate-50'} px-4 py-3 text-sm text-slate-900 transition-all placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10`}
              />
              {fieldErrors.username && (
                <p className="ml-1 text-[10px] font-bold text-red-500 uppercase tracking-tighter">Please fill all blank</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="ml-1 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                Password
              </label>
              <input
                type="password"
                name="password"
                onChange={formLogin}
                placeholder="••••••••"
                // Dynamic Border: Red if empty
                className={`w-full rounded-xl border ${fieldErrors.password ? 'border-red-500 bg-red-50/30' : 'border-slate-200 bg-slate-50'} px-4 py-3 text-sm text-slate-900 transition-all placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10`}
              />
              {fieldErrors.password && (
                <p className="ml-1 text-[10px] font-bold text-red-500 uppercase tracking-tighter">Please fill all blank</p>
              )}
            </div>

            <div className="flex flex-col gap-3 pt-2">
              <button
                type="submit"
                className="w-full rounded-xl bg-indigo-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition-all hover:bg-indigo-700 active:scale-[0.98]"
              >
                Login
              </button>

              <Link
                to="/register"
                className="flex w-full items-center justify-center rounded-xl border border-slate-200 py-3.5 text-sm font-semibold text-slate-700 transition-all hover:bg-slate-50 active:scale-[0.98]"
              >
                Sign Up
              </Link>
            </div>
          </form>

          <p className="mt-8 text-center text-xs text-slate-400">
            Secure access for authorized users &copy; 2026
          </p>
        </div>
      </div>
    </div>
  );
}