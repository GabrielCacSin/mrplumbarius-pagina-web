import { TITULO } from "../../_components/estilos";
import { crearClienteAction } from "../actions";
import { ClienteForm } from "../cliente-form";

export default function NuevoClientePage() {
  return (
    <div className="space-y-6">
      <h1 className={TITULO}>Nuevo cliente</h1>
      <ClienteForm accion={crearClienteAction} textoBoton="Crear cliente" />
    </div>
  );
}
