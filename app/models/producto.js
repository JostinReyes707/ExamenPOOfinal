import Model from "./model.js";

export default class Producto extends Model {
  table = "productos";

  constructor(nombre, codigo, precio, stock, categoria) {
    super();
    this.id = Date.now();
    this.nombre = nombre;
    this.codigo = codigo;
    this.precio = precio;
    this.stock = stock;
    this.categoria = categoria;
  }
}
