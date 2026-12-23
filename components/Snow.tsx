/* Tiny falling snowballs over the whole site. Small and see-through so text stays readable;
   they never block clicks and are hidden for visitors who ask for reduced motion. */
export default function Snow() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-40 overflow-hidden motion-reduce:hidden">
      <style>{`@keyframes snowfall{from{transform:translate3d(0,-10px,0)}to{transform:translate3d(24px,105vh,0)}}`}</style>
      {Array.from({length: 36}, (_, i) => {
        const size = 3 + (i % 3);
        return <span key={i} className="absolute top-0 rounded-full bg-white/70" style={{left: `${(i * 37 + 3) % 100}%`, width: size, height: size, boxShadow: "0 0 0 1px rgba(90,120,170,.3)", animation: `snowfall ${11 + (i % 8)}s linear ${-i * 1.3}s infinite`}} />;
      })}
    </div>
  );
}
