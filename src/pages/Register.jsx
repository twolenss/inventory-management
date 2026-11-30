import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, LockKeyhole, Package, User } from "lucide-react";
import { register } from "../services/authService";

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField(event) {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (form.password.length < 12) {
      setError("Password must be at least 12 characters long.");
      return;
    }

    setIsSubmitting(true);

    try {
      await register(form.name, form.email, form.password);

      navigate("/login", { replace: true });
    } catch (error) {
      setError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background via-background to-accent/15 px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-border bg-surface p-8 shadow-lg sm:p-10">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/15">
            <Package className="h-7 w-7 text-accent" />
          </div>

          <h1 className="text-2xl font-bold text-primary-text">
            Create an account
          </h1>

          <p className="mt-2 text-sm text-secondary-text">
            Register to access the inventory.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-primary-text">
              Name
            </span>

            <div className="relative">
              <User className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-secondary-text" />

              <input
                type="text"
                name="name"
                required
                value={form.name}
                onChange={updateField}
                placeholder="Your name"
                className="w-full rounded-lg border border-border bg-background px-10 py-3 text-primary-text outline-none transition focus:border-accent focus:ring-4 focus:ring-accent/15"
              />
            </div>
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-primary-text">
              Email address
            </span>

            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-secondary-text" />

              <input
                type="email"
                name="email"
                required
                value={form.email}
                onChange={updateField}
                placeholder="you@example.com"
                className="w-full rounded-lg border border-border bg-background px-10 py-3 text-primary-text outline-none transition focus:border-accent focus:ring-4 focus:ring-accent/15"
              />
            </div>
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-primary-text">
              Password
            </span>

            <div className="relative">
              <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-secondary-text" />

              <input
                type="password"
                name="password"
                required
                minLength="12"
                value={form.password}
                onChange={updateField}
                placeholder="At least 12 characters"
                className="w-full rounded-lg border border-border bg-background px-10 py-3 text-primary-text outline-none transition focus:border-accent focus:ring-4 focus:ring-accent/15"
              />
            </div>
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-primary-text">
              Confirm password
            </span>

            <div className="relative">
              <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-secondary-text" />

              <input
                type="password"
                name="confirmPassword"
                required
                value={form.confirmPassword}
                onChange={updateField}
                placeholder="Repeat your password"
                className="w-full rounded-lg border border-border bg-background px-10 py-3 text-primary-text outline-none transition focus:border-accent focus:ring-4 focus:ring-accent/15"
              />
            </div>
          </label>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-accent px-4 py-3 font-semibold text-primary-text shadow-sm transition hover:bg-accent-warm hover:text-white disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? "Creating account..." : "Create account"}
          </button>

          <p className="text-center text-sm text-secondary-text">
            Already have an account?{" "}
            <Link to="/login" className="font-semibold text-primary-text hover:text-accent-warm">
              Sign in
            </Link>
          </p>
        </form>
      </section>
    </main>
  );
}

export default Register;