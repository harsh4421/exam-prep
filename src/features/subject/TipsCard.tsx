export default function TipsCard({ tips }: { tips: string }) {
  return (
    <section className="rounded-3xl border border-hl/30 bg-surface/80 p-5 backdrop-blur-sm">
      <h2 className="font-display text-lg font-bold"><span className="hl">Exam tips</span></h2>
      <p className="mt-3 text-muted">{tips}</p>
    </section>
  );
}
