import Model from "./model.js";

export default class Movimiento extends Model {
  table = "movimientos";

  constructor(productoId, productoNombre, tipo, cantidad, detalle) {
    super();
    this.id = Date.now();
    this.productoId = productoId;
    this.productoNombre = productoNombre;
    this.tipo = tipo;
    this.cantidad = cantidad;
    this.detalle = detalle;
    this.fecha = new Date().toISOString();
  }
}
