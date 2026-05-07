import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerApiCall } from "../service/AuthService";
import type { RegisterDto } from "../model/RegisterDto";

export default function RegisterComponent() {
  const [register, setRegister] = useState<RegisterDto>({
    username: "",
    password: "",
    email: "",
  });
  
  // New state for handling feedback and validation
  const [message, setMessage] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ username?: boolean; email?: boolean; password?: boolean }>({});
  
  const navigator = useNavigate();

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setRegister({ ...register, [name]: value });
    
    // Clear red border when user starts typing
    if (fieldErrors[name as keyof typeof fieldErrors]) {
      setFieldErrors({ ...fieldErrors, [name]: false });
    }
  };

  const submitHandler = (e: FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setIsSuccess(false);

    // 1. Validation: Ensure no fields are empty
    const errors = {
      username: !register.username.trim(),
      email: !register.email.trim(),
      password: !register.password.trim(),
    };

    if (errors.username || errors.email || errors.password) {
      setFieldErrors(errors);
      return; // Stop here if validation fails
    }

    // 2. API Call
    registerApiCall(register)
      .then(() => {
        // Success logic
        setIsSuccess(true);
        setMessage("Registration successful! You can now login to access all features.");
        
        // Optional: Redirect to login after a short delay so they can read the message
        setTimeout(() => {
          navigator("/login");
        }, 3000);
      })
      .catch((error) => {
        console.error("Registration error:", error);
        setIsSuccess(false);
        setMessage("Connection to Vault failed or user already exists.");
      });
  };

  return (
    <div className="relative z-10 flex min-h-[90vh] items-center justify-center bg-slate-50 px-6 py-12">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-center gap-3">
          <span className="h-px w-8 bg-slate-300"></span>
          <h1 className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">
            Initialize Access
          </h1>
          <span className="h-px w-8 bg-slate-300"></span>
        </div>

        <div className="relative rounded-2xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-200/50">
          <h2 className="mb-8 text-center text-3xl font-light tracking-tight text-slate-800">
            Create <span className="font-bold text-indigo-600">Account</span>
          </h2>

          {/* CUSTOM FEEDBACK MESSAGE */}
          {message && (
            <div className={`mb-6 rounded-lg p-3 text-center text-xs font-bold uppercase tracking-tight border ${
              isSuccess ? "bg-emerald-50 border-emerald-200 text-emerald-600" : "bg-red-50 border-red-100 text-red-500"
            }`}>
              {message}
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
                onChange={handleInputChange}
                placeholder="Choose a username"
                className={`w-full rounded-xl border ${fieldErrors.username ? 'border-red-500 bg-red-50/30' : 'border-slate-200 bg-slate-50'} px-4 py-3 text-sm text-slate-900 transition-all placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10`}
              />
              {fieldErrors.username && (
                <p className="ml-1 text-[10px] font-bold text-red-500 uppercase tracking-tighter">Please fill all blank</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="ml-1 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                onChange={handleInputChange}
                placeholder="name@example.com"
                className={`w-full rounded-xl border ${fieldErrors.email ? 'border-red-500 bg-red-50/30' : 'border-slate-200 bg-slate-50'} px-4 py-3 text-sm text-slate-900 transition-all placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10`}
              />
              {fieldErrors.email && (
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
                onChange={handleInputChange}
                placeholder="••••••••"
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
                Sign Up
              </button>

              <div className="mt-4 text-center">
                <span className="text-xs text-slate-400">Already have an account? </span>
                <Link
                  to="/login"
                  className="text-xs font-bold text-indigo-600 hover:text-indigo-500 transition-colors"
                >
                  Login here
                </Link>
              </div>
            </div>
          </form>

          <p className="mt-8 text-center text-xs text-slate-400">
            System initialization protocol &copy; 2026
          </p>
        </div>
      </div>
    </div>
  );
}