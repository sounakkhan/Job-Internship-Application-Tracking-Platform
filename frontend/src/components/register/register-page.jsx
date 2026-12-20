import { AmbientBackground } from '../dashboard/ambient-background';
import { RegisterCard } from './register-card';
import { RegisterHero } from './register-hero';

export function RegisterPage({ role, setRole, form, setForm, error, loading, handleSubmit }) {
  return (
    <div className="relative isolate min-h-dvh bg-[#090d16]">
      <AmbientBackground />
      <main className="grid min-h-dvh grid-cols-1 gap-4 p-4 lg:grid-cols-2">
        <div className="order-2 lg:order-1"><RegisterHero role={role} /></div>
        <div className="order-1 flex items-center justify-center py-6 lg:order-2 lg:py-10">
          <RegisterCard form={form} setForm={setForm} setRole={setRole} error={error} loading={loading} handleSubmit={handleSubmit} />
        </div>
      </main>
    </div>
  );
}
