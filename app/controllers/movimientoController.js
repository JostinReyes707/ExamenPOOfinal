import inquirer from "inquirer";
import chalk from "chalk";

import Movimiento from "../models/movimiento.js";
import Producto from "../models/producto.js";

export default class MovimientoController {
  constructor() {
    this.movimiento = new Movimiento();
    this.producto = new Producto();
  }

  async await() {
    await inquirer.prompt([
      {
        type: "input",
        name: "awaitTime",
        message: "Teclee Enter para continuar...",
      },
    ]);
  }

  async registrarMovimiento() {
    const productos = await this.producto.load();
    if (productos.length === 0) {
      console.log(chalk.bgRed.white("No hay productos registrados."));
      await this.await();
      return;
    }

    const { productoId, tipo, cantidad, detalle } = await inquirer.prompt([
      {
        type: "select",
        name: "productoId",
        message: "Seleccione el producto:",
        choices: productos.map((producto) => ({
          name: `${producto.nombre} (${producto.codigo})`,
          value: producto.id,
        })),
      },
      {
        type: "select",
        name: "tipo",
        message: "Tipo de movimiento:",
        choices: [
          { name: "Entrada", value: "entrada" },
          { name: "Salida", value: "salida" },
        ],
      },
      {
        type: "input",
        name: "cantidad",
        message: "Ingrese la cantidad:",
        validate: (input) => (/^\d+$/.test(input.trim()) ? true : "Debe ser un número entero."),
      },
      {
        type: "input",
        name: "detalle",
        message: "Detalle del movimiento:",
        default: "Sin detalle",
      },
    ]);

    const productoSeleccionado = productos.find((producto) => producto.id === productoId);
    if (!productoSeleccionado) {
      console.log(chalk.bgRed.white("Producto no válido."));
      await this.await();
      return;
    }

    const cantidadNum = Number(cantidad);
    const nuevoStock =
      tipo === "entrada"
        ? productoSeleccionado.stock + cantidadNum
        : productoSeleccionado.stock - cantidadNum;

    if (nuevoStock < 0) {
      console.log(chalk.bgRed.white("No hay suficiente stock para registrar la salida."));
      await this.await();
      return;
    }

    const productosActualizados = productos.map((producto) =>
      producto.id === productoId ? { ...producto, stock: nuevoStock } : producto,
    );

    await this.producto.update(productosActualizados);
    await this.movimiento.save({
      table: this.movimiento.getTable(),
      id: Date.now(),
      productoId: productoSeleccionado.id,
      productoNombre: productoSeleccionado.nombre,
      tipo,
      cantidad: cantidadNum,
      detalle: detalle.trim(),
      fecha: new Date().toISOString(),
    });

    console.log(chalk.bgGreen.white("Movimiento registrado correctamente"));
    await this.await();
  }

  async verMovimientos() {
    const movimientos = await this.movimiento.load();
    console.log(chalk.bgBlue.white("Historial de movimientos"));
    console.table(movimientos);
    await this.await();
  }
}
