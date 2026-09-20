import { TITULO } from "../../_components/estilos";
import { ImportarCsv } from "./importar-csv";

export default function ImportarClientesPage() {
  return (
    <div className="space-y-6">
      <h1 className={TITULO}>Importar clientes desde CSV</h1>
      <ImportarCsv />
    </div>
  );
}
