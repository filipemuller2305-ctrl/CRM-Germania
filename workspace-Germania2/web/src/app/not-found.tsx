import Link from "next/link";
import { SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <div className="scg-page">
      <section className="scg-card scg-empty scg-not-found">
        <SearchX size={30} />
        <h1>Registro não encontrado</h1>
        <p>O item pode ter sido removido ou o endereço está incorreto.</p>
        <Link href="/" className="scg-button scg-button-primary">Voltar ao Meu Dia</Link>
      </section>
    </div>
  );
}
