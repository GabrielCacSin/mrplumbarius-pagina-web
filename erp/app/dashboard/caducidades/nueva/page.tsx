import { TITULO } from "../../_components/estilos";
import { crearCaducidadAction } from "../actions";
import { CaducidadForm } from "../caducidad-form";

export default function NuevaCaducidadPage() {
  return (
    <div className="space-y-6">
      <h1 className={TITULO}>Nueva caducidad</h1>
      <CaducidadForm accion={crearCaducidadAction} textoBoton="Crear caducidad" />
    </div>
  );
}
