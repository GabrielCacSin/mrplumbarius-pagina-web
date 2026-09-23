import { TITULO } from "../../_components/estilos";
import { crearProveedorAction } from "../actions";
import { ProveedorForm } from "../proveedor-form";

export default function NuevoProveedorPage() {
  return (
    <div className="space-y-6">
      <h1 className={TITULO}>Nuevo proveedor</h1>
      <ProveedorForm accion={crearProveedorAction} textoBoton="Crear proveedor" />
    </div>
  );
}
