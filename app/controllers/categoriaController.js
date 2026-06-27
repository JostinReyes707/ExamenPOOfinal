import inquirer from "inquirer";
import chalk from "chalk";

import Categoria from "../models/categoria.js";

export default class CategoriaController {
  opcion = 0;
  opciones = [
    {
      name: "Menu anterior",
      value: 0,
    },
    {
      name: "Mostrar categorías",
      value: 1,
    },
    {
      name: "Crear categoría",
      value: 2,
    },
    {
      name: "Editar categoría",
      value: 3,
    },
    {
      name: "Eliminar categoría",
      value: 4,
    },
  ];

  constructor(opcion) {
    this.opcion = opcion;
    this.categoria = new Categoria();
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
    console.log(chalk.bgCyan.white("**** Menú de Categorías ****"));
    const setup = await inquirer.prompt([
      {
        type: "select",
        name: "optCategoria",
        message: "¿Qué deseas hacer?",
        choices: this.opciones,
      },
    ]);

    return setup.optCategoria;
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
    } else {
      console.log(chalk.bgRed.white("Opción no válida"));
    }
  }

  async create() {
    console.clear();
    console.log(chalk.bgGreen.white("Creando categoría..."));

    const payload = await inquirer.prompt([
      {
        type: "input",
        name: "nombre",
        message: "Ingrese el nombre de la categoría:",
        validate: (input) => {
          if (input.trim() === "") {
            return "El nombre de la categoría no puede estar vacío.";
          }
          return true;
        },
      },
      {
        type: "input",
        name: "descripcion",
        message: "Ingrese una descripción breve:",
        default: "Sin descripción",
      },
    ]);

    payload.nombre = payload.nombre.trim();
    payload.descripcion = payload.descripcion.trim();

    const existe = await this.validateCategoria(payload.nombre);
    if (existe) {
      console.log(chalk.bgRed.white("La categoría ya existe"));
      await this.await();
      return;
    }

    await this.categoria.save({
      table: this.categoria.getTable(),
      id: Date.now(),
      nombre: payload.nombre,
      descripcion: payload.descripcion,
    });

    console.log(chalk.bgGreen.white("Categoría creada exitosamente"));
    await this.await();
  }

  async read() {
    console.log(chalk.bgBlue.white("Mostrando categorías..."));
    console.log();
    const categorias = await this.categoria.load();
    console.table(categorias);
    console.log();
    await this.await();
  }

  async update() {
    console.clear();
    console.log(chalk.bgYellow.white("Editando categoría..."));
    const categorias = await this.categoria.load();

    if (categorias.length === 0) {
      console.log(chalk.bgRed.white("No hay categorías registradas."));
      await this.await();
      return;
    }

    const { categoriaId } = await inquirer.prompt([
      {
        type: "select",
        name: "categoriaId",
        message: "Seleccione la categoría que desea editar:",
        choices: categorias.map((categoria) => ({
          name: categoria.nombre,
          value: categoria.id,
        })),
      },
    ]);

    const categoriaSeleccionada = categorias.find(
      (categoria) => categoria.id === categoriaId,
    );

    if (!categoriaSeleccionada) {
      console.log(chalk.bgRed.white("Selección inválida."));
      await this.await();
      return;
    }

    const payload = await inquirer.prompt([
      {
        type: "input",
        name: "nombre",
        message: "Ingrese el nuevo nombre de la categoría:",
        default: categoriaSeleccionada.nombre,
      },
      {
        type: "input",
        name: "descripcion",
        message: "Ingrese la nueva descripción:",
        default: categoriaSeleccionada.descripcion || "Sin descripción",
      },
    ]);

    const existe = await this.validateCategoria(payload.nombre);
    if (
      existe &&
      payload.nombre.trim().toLowerCase() !==
        categoriaSeleccionada.nombre.trim().toLowerCase()
    ) {
      console.log(chalk.bgRed.white("Ya existe otra categoría con ese nombre."));
      await this.await();
      return;
    }

    const categoriasActualizadas = categorias.map((categoria) =>
      categoria.id === categoriaId
        ? {
            ...categoria,
            nombre: payload.nombre.trim(),
            descripcion: payload.descripcion.trim(),
          }
        : categoria,
    );

    await this.categoria.update(categoriasActualizadas);
    console.log(chalk.bgGreen.white("Categoría actualizada correctamente"));
    await this.await();
  }

  async delete() {
    console.clear();
    console.log(chalk.bgRed.white("Eliminando categoría..."));
    const categorias = await this.categoria.load();

    if (categorias.length === 0) {
      console.log(chalk.bgRed.white("No hay categorías registradas."));
      await this.await();
      return;
    }

    const { categoriaId } = await inquirer.prompt([
      {
        type: "select",
        name: "categoriaId",
        message: "Seleccione la categoría que desea eliminar:",
        choices: categorias.map((categoria) => ({
          name: categoria.nombre,
          value: categoria.id,
        })),
      },
    ]);

    const categoriasActualizadas = categorias.filter(
      (categoria) => categoria.id !== categoriaId,
    );

    await this.categoria.update(categoriasActualizadas);
    console.log(chalk.bgGreen.white("Categoría eliminada correctamente"));
    await this.await();
  }

  async validateCategoria(nombre) {
    const categoria = await this.buscarCategoria(nombre);
    return Boolean(categoria);
  }

  normalizarTexto(texto) {
    return texto
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim();
  }

  async buscarCategoria(nombre) {
    const categorias = await this.categoria.load();
    const nombreNormalizado = this.normalizarTexto(nombre);

    return categorias.find(
      (categoria) =>
        this.normalizarTexto(categoria.nombre) === nombreNormalizado,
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
