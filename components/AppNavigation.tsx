type AppNavigationProps = {
  onHome: () => void;
  onCreateRoute: () => void;
  isBusy: boolean;
};

export function AppNavigation({ onHome, onCreateRoute, isBusy }: AppNavigationProps) {
  return <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-6 sm:px-8">
    <button type="button" disabled={isBusy} onClick={onHome} className="text-xl font-black tracking-[-0.08em] disabled:opacity-50" aria-label="Ir al inicio">skill<span className="text-[#ef714f]">sprint</span></button>
    <div className="hidden items-center gap-7 text-sm font-medium text-[#60706d] sm:flex"><button type="button" disabled={isBusy} onClick={onHome}>Inicio</button><button type="button" disabled={isBusy} onClick={onCreateRoute}>Crear ruta</button></div>
    <button type="button" disabled={isBusy} onClick={onCreateRoute} className="rounded-full bg-[#d8ee7f] px-4 py-2 text-xs font-bold tracking-wide transition hover:-translate-y-0.5 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50">MI RUTA →</button>
  </nav>;
}
