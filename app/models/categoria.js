import Model from "./model.js";

export default class Categoria extends Model {
  table = "categorias";

  constructor(nombre, descripcion) {
    super();
    this.id = Date.now();
    this.nombre = nombre;
    this.descripcion = descripcion;
  }
}
