type AppNavigationProps = {
  onHome: () => void;
  onCreateRoute: () => void;
};

export function AppNavigation({ onHome, onCreateRoute }: AppNavigationProps) {
  return <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-6 sm:px-8">
    <button onClick={onHome} className="text-xl font-black tracking-[-0.08em]" aria-label="Ir al inicio">skill<span className="text-[#ef714f]">path</span></button>
    <div className="hidden items-center gap-7 text-sm font-medium text-[#60706d] sm:flex"><button onClick={onHome}>Inicio</button><button onClick={onCreateRoute}>Crear ruta</button></div>
    <button onClick={onCreateRoute} className="rounded-full bg-[#d8ee7f] px-4 py-2 text-xs font-bold tracking-wide transition hover:-translate-y-0.5">MI RUTA →</button>
  </nav>;
}
