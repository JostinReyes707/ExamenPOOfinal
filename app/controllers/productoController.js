import inquirer from "inquirer";
import chalk from "chalk";

import Producto from "../models/producto.js";
import Categoria from "../models/categoria.js";
import MovimientoController from "./movimientoController.js";

export default class ProductoController {
  opcion = 0;
  opciones = [
    {
      name: "Menu anterior",
      value: 0,
    },
    {
      name: "Mostrar productos",
      value: 1,
    },
    {
      name: "Crear producto",
      value: 2,
    },
    {
      name: "Editar producto",
      value: 3,
    },
    {
      name: "Eliminar producto",
      value: 4,
    },
    {
      name: "Registrar entrada/salida",
      value: 5,
    },
    {
      name: "Buscar producto",
      value: 6,
    },
  ];

  constructor(opcion) {
    this.opcion = opcion;
    this.producto = new Producto();
    this.categoria = new Categoria();
    this.movimientoController = new MovimientoController();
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

  async menu() {
    console.clear();
    console.log(chalk.bgMagenta.white("**** Menú de Productos ****"));
    const setup = await inquirer.prompt([
      {
        type: "select",
        name: "optProducto",
        message: "¿Qué deseas hacer?",
        choices: this.opciones,
      },
    ]);

    return setup.optProducto;
  }

  async validarMenu(opcion) {
    if (opcion === 0) {
      return;
    } else if (opcion === 1) {
      await this.read();
    } else if (opcion === 2) {
      await this.create();
    } else if (opcion === 3) {
      await this.update();
    } else if (opcion === 4) {
      await this.delete();
    } else if (opcion === 5) {
      await this.movimientoController.registrarMovimiento();
    } else if (opcion === 6) {
      await this.buscar();
    } else {
      console.log(chalk.bgRed.white("Opción no válida"));
    }
  }

  async create() {
    console.clear();
    console.log(chalk.bgGreen.white("Creando producto..."));

    const categorias = await this.categoria.load();
    if (categorias.length === 0) {
      console.log(chalk.bgRed.white("Primero debe registrar una categoría."));
      await this.await();
      return;
    }

    const payload = await inquirer.prompt([
      {
        type: "input",
        name: "nombre",
        message: "Ingrese el nombre del producto:",
        validate: (input) => {
          if (input.trim() === "") {
            return "El nombre del producto no puede estar vacío.";
          }
          return true;
        },
      },
      {
        type: "input",
        name: "codigo",
        message: "Ingrese el código del producto:",
        validate: (input) => {
          if (input.trim() === "") {
            return "El código del producto no puede estar vacío.";
          }
          return true;
        },
      },
      {
        type: "input",
        name: "precio",
        message: "Ingrese el precio del producto:",
        validate: (input) => {
          if (!/^\d+(\.\d{1,2})?$/.test(input.trim())) {
            return "El precio debe ser un número válido.";
          }
          return true;
        },
      },
      {
        type: "input",
        name: "stock",
        message: "Ingrese la cantidad en stock:",
        validate: (input) => {
          if (!/^\d+$/.test(input.trim())) {
            return "El stock debe ser un número entero.";
          }
          return true;
        },
      },
      {
        type: "select",
        name: "categoriaId",
        message: "Seleccione una categoría:",
        choices: categorias.map((categoria) => ({
          name: categoria.nombre,
          value: categoria.id,
        })),
      },
    ]);

    const existe = await this.validateProducto(payload.codigo);
    if (existe) {
      console.log(chalk.bgRed.white("Ya existe un producto con ese código"));
      await this.await();
      return;
    }

    const categoriaSeleccionada = categorias.find(
      (categoria) => categoria.id === payload.categoriaId,
    );

    await this.producto.save({
      table: this.producto.getTable(),
      id: Date.now(),
      nombre: payload.nombre.trim(),
      codigo: payload.codigo.trim(),
      precio: Number(payload.precio),
      stock: Number(payload.stock),
      categoria: categoriaSeleccionada?.nombre || "Sin categoría",
    });

    console.log(chalk.bgGreen.white("Producto creado exitosamente"));
    await this.await();
  }

  async read() {
    console.log(chalk.bgBlue.white("Mostrando productos..."));
    console.log();
    const productos = await this.producto.load();
    const productosConAlerta = productos.map((producto) => ({
      ...producto,
      estado: producto.stock <= 5 ? "⚠ Bajo" : "OK",
    }));
    console.table(productosConAlerta);
    console.log();
    await this.await();
  }

  async update() {
    console.clear();
    console.log(chalk.bgYellow.white("Editando producto..."));
    const productos = await this.producto.load();

    if (productos.length === 0) {
      console.log(chalk.bgRed.white("No hay productos registrados."));
      await this.await();
      return;
    }

    const { productoId } = await inquirer.prompt([
      {
        type: "select",
        name: "productoId",
        message: "Seleccione el producto que desea editar:",
        choices: productos.map((producto) => ({
          name: `${producto.nombre} (${producto.codigo})`,
          value: producto.id,
        })),
      },
    ]);

    const productoSeleccionado = productos.find(
      (producto) => producto.id === productoId,
    );

    if (!productoSeleccionado) {
      console.log(chalk.bgRed.white("Selección inválida."));
      await this.await();
      return;
    }

    const categorias = await this.categoria.load();
    const payload = await inquirer.prompt([
      {
        type: "input",
        name: "nombre",
        message: "Ingrese el nuevo nombre del producto:",
        default: productoSeleccionado.nombre,
      },
      {
        type: "input",
        name: "codigo",
        message: "Ingrese el nuevo código del producto:",
        default: productoSeleccionado.codigo,
      },
      {
        type: "input",
        name: "precio",
        message: "Ingrese el nuevo precio:",
        default: String(productoSeleccionado.precio),
        validate: (input) => {
          if (!/^\d+(\.\d{1,2})?$/.test(input.trim())) {
            return "El precio debe ser un número válido.";
          }
          return true;
        },
      },
      {
        type: "input",
        name: "stock",
        message: "Ingrese el nuevo stock:",
        default: String(productoSeleccionado.stock),
        validate: (input) => {
          if (!/^\d+$/.test(input.trim())) {
            return "El stock debe ser un número entero.";
          }
          return true;
        },
      },
      {
        type: "select",
        name: "categoriaId",
        message: "Seleccione la nueva categoría:",
        choices: categorias.map((categoria) => ({
          name: categoria.nombre,
          value: categoria.id,
        })),
      },
    ]);

    const existe = await this.validateProducto(payload.codigo);
    if (
      existe &&
      payload.codigo.trim().toLowerCase() !==
        productoSeleccionado.codigo.trim().toLowerCase()
    ) {
      console.log(chalk.bgRed.white("Ya existe otro producto con ese código."));
      await this.await();
      return;
    }

    const categoriaSeleccionada = categorias.find(
      (categoria) => categoria.id === payload.categoriaId,
    );

    const productosActualizados = productos.map((producto) =>
      producto.id === productoId
        ? {
            ...producto,
            nombre: payload.nombre.trim(),
            codigo: payload.codigo.trim(),
            precio: Number(payload.precio),
            stock: Number(payload.stock),
            categoria: categoriaSeleccionada?.nombre || "Sin categoría",
          }
        : producto,
    );

    await this.producto.update(productosActualizados);
    console.log(chalk.bgGreen.white("Producto actualizado correctamente"));
    await this.await();
  }

  async delete() {
    console.clear();
    console.log(chalk.bgRed.white("Eliminando producto..."));
    const productos = await this.producto.load();

    if (productos.length === 0) {
      console.log(chalk.bgRed.white("No hay productos registrados."));
      await this.await();
      return;
    }

    const { productoId } = await inquirer.prompt([
      {
        type: "select",
        name: "productoId",
        message: "Seleccione el producto que desea eliminar:",
        choices: productos.map((producto) => ({
          name: `${producto.nombre} (${producto.codigo})`,
          value: producto.id,
        })),
      },
    ]);

    const productosActualizados = productos.filter(
      (producto) => producto.id !== productoId,
    );

    await this.producto.update(productosActualizados);
    console.log(chalk.bgGreen.white("Producto eliminado correctamente"));
    await this.await();
  }

  async buscar() {
    console.clear();
    console.log(chalk.bgYellow.white("Buscar producto..."));
    const { termino } = await inquirer.prompt([
      {
        type: "input",
        name: "termino",
        message: "Ingrese el nombre o código del producto:",
      },
    ]);

    const productos = await this.producto.load();
    const resultado = productos.filter((producto) => {
      const texto = `${producto.nombre} ${producto.codigo}`.toLowerCase();
      return texto.includes(termino.toLowerCase().trim());
    });

    if (resultado.length === 0) {
      console.log(chalk.bgRed.white("No se encontraron productos."));
    } else {
      console.table(resultado);
    }

    await this.await();
  }

  async validateProducto(codigo) {
    const producto = await this.buscarProducto(codigo);
    return Boolean(producto);
  }

  normalizarTexto(texto) {
    return texto
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim();
  }

  async buscarProducto(codigo) {
    const productos = await this.producto.load();
    const codigoNormalizado = this.normalizarTexto(codigo);

    return productos.find(
      (producto) => this.normalizarTexto(producto.codigo) === codigoNormalizado,
    );
  }

  async init() {
    let opcion;
    do {
      console.clear();
      opcion = await this.menu();
      await this.validarMenu(opcion);
    } while (opcion !== 0);
  }
}
